import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { orderService } from '../services/api';
import { createGooglePayButton, isGooglePayAvailable } from '../utils/googlePayUtil';
import { createPayPalButton, isPayPalAvailable, renderPayPalButton } from '../utils/paypalUtil';
import '../styles/CheckoutPage.css';

const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { items, total, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [googlePayAvailable, setGooglePayAvailable] = useState(false);
  const [paypalAvailable, setPaypalAvailable] = useState(false);
  const googlePayButtonRef = useRef<HTMLDivElement>(null);
  const paypalButtonRef = useRef<HTMLDivElement>(null);
  const [paypalToken, setPaypalToken] = useState<string | null>(null);
  const [paypalButtonInitialized, setPaypalButtonInitialized] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    paymentMethod: 'credit_card',
  });
  // The Google Pay button is created once and its callback can outlive the
  // render that created it. Keep the latest checkout fields available there.
  const formDataRef = useRef(formData);
  formDataRef.current = formData;

  useEffect(() => {
    checkGooglePayAvailability();
    checkPayPalAvailability();
  }, []);

  useEffect(() => {
    if (formData.paymentMethod === 'google_pay' && googlePayAvailable && googlePayButtonRef.current) {
      initializeGooglePayButton();
    }
  }, [formData.paymentMethod, googlePayAvailable]);

  useEffect(() => {
    if (formData.paymentMethod === 'paypal' && paypalAvailable && paypalButtonRef.current) {
      initializePayPalButton();
    }
  }, [formData.paymentMethod, paypalAvailable]);

  const checkGooglePayAvailability = async () => {
    const available = await isGooglePayAvailable();
    setGooglePayAvailable(available);
  };

  const checkPayPalAvailability = () => {
    const available = isPayPalAvailable();
    setPaypalAvailable(available);
  };

  const initializeGooglePayButton = async () => {
    if (!googlePayButtonRef.current) return;

    const finalAmount = (total * 1.1 + (total > 100 ? 0 : 10)).toFixed(2);
    try {
      const button = await createGooglePayButton(
        finalAmount,
        (token) => {
          void submitOrderAndPayment('google_pay', token);
        },
        (errorMsg) => {
          setError(errorMsg);
        }
      );

      if (button && googlePayButtonRef.current) {
        googlePayButtonRef.current.innerHTML = '';
        googlePayButtonRef.current.appendChild(button);
      }
    } catch (err) {
      setError('Failed to initialize Google Pay');
    }
  };

  const initializePayPalButton = () => {
    if (!paypalButtonRef.current) return;

    const finalAmount = (total * 1.1 + (total > 100 ? 0 : 10)).toFixed(2);
    try {
      const button = createPayPalButton(
        finalAmount,
        (token, details) => {
          setPaypalToken(token);
        },
        (errorMsg) => {
          setError(errorMsg);
        }
      );

      if (button && paypalButtonRef.current) {
        paypalButtonRef.current.innerHTML = '';
        const rendered = renderPayPalButton('paypal-button-container', button);
        if (rendered) {
          setPaypalButtonInitialized(true);
        }
      }
    } catch (err) {
      setError('Failed to initialize PayPal');
    }
  };

  const submitOrderAndPayment = async (paymentMethod: string, paymentToken?: string) => {
    setLoading(true);
    setError('');

    try {
      const checkoutData = formDataRef.current;
      const requiredShippingFields = [
        checkoutData.firstName,
        checkoutData.lastName,
        checkoutData.phone,
        checkoutData.address,
        checkoutData.city,
        checkoutData.state,
        checkoutData.zipCode,
      ];
      if (requiredShippingFields.some((value) => !value.trim())) {
        throw new Error('Please complete all shipping information before placing your order.');
      }

      const orderResponse = await orderService.create({
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        shippingAddress: {
          fullName: `${checkoutData.firstName} ${checkoutData.lastName}`.trim(),
          street: checkoutData.address.trim(),
          city: checkoutData.city.trim(),
          state: checkoutData.state.trim(),
          zipCode: checkoutData.zipCode.trim(),
          country: 'USA',
          phone: checkoutData.phone.trim(),
        },
        paymentMethod,
      });
      const orderId = orderResponse.data?.data?._id;
      if (!orderId) throw new Error('Failed to retrieve order ID');

      const paymentResponse = await orderService.processPayment({
        orderId,
        paymentMethod,
        paymentToken,
      });

      if (paymentResponse.data?.data?.paymentStatus === 'completed') {
        clearCart();
        navigate(`/order-confirmation/${orderId}`);
      } else {
        navigate(`/payment-failed/${orderId}`);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'An error occurred. Please try again.');
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="checkout-page">
        <div className="error">Your cart is empty. Please add items before checkout.</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="checkout-page">
        <div className="error">
          Please log in to proceed with checkout.
          <br />
          <button onClick={() => navigate('/login')}>Go to Login</button>
        </div>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.paymentMethod === 'paypal' && !paypalToken) {
      setError('Please complete PayPal payment');
      return;
    }

    setLoading(true);
    setError('');

    await submitOrderAndPayment(formData.paymentMethod, paypalToken || undefined);
  };

  const tax = total * 0.1;
  const shipping = total > 100 ? 0 : 10;
  const finalTotal = total + tax + shipping;

  return (
    <div className="checkout-page">
      <h1>Checkout</h1>

      <div className="checkout-container">
        <div className="checkout-form">
          <form onSubmit={handleSubmit}>
            <h2>Shipping Information</h2>
            <div className="form-row">
              <input
                type="text"
                name="firstName"
                placeholder="First Name"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="lastName"
                placeholder="Last Name"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </div>

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <input
              type="tel"
              name="phone"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="address"
              placeholder="Street Address"
              value={formData.address}
              onChange={handleChange}
              required
            />

            <div className="form-row">
              <input
                type="text"
                name="city"
                placeholder="City"
                value={formData.city}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="state"
                placeholder="State"
                value={formData.state}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="zipCode"
                placeholder="Zip Code"
                value={formData.zipCode}
                onChange={handleChange}
                required
              />
            </div>

            <h2>Payment Method</h2>
            <select name="paymentMethod" value={formData.paymentMethod} onChange={handleChange}>
              {/* <option value="credit_card">Credit Card</option>
              <option value="debit_card">Debit Card</option>
              {paypalAvailable && <option value="paypal">PayPal</option>} */}
              {googlePayAvailable && <option value="google_pay">Google Pay</option>}
            </select>

            {formData.paymentMethod === 'google_pay' && (
              <div className="google-pay-container">
                <div ref={googlePayButtonRef} className="google-pay-button"></div>
              </div>
            )}

            {formData.paymentMethod === 'paypal' && (
              <div className="paypal-container">
                <div ref={paypalButtonRef} id="paypal-button-container" className="paypal-button"></div>
              </div>
            )}

            {error && <p className="error">{error}</p>}

            {formData.paymentMethod !== 'google_pay' && (
              <button type="submit" className="place-order-btn" disabled={loading}>
                {loading ? 'Placing Order...' : 'Place Order'}
              </button>
            )}
          </form>
        </div>

        <div className="order-summary">
          <h2>Order Summary</h2>
          <div className="items-list">
            {items.map((item) => (
              <div key={item.productId} className="summary-item">
                <span>{item.productName}</span>
                <span>
                  {item.quantity}x ${item.price.toFixed(2)}
                </span>
                <span>${(item.quantity * item.price).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <hr />

          <div className="summary-row">
            <span>Subtotal:</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Tax (10%):</span>
            <span>${tax.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping:</span>
            <span>${shipping.toFixed(2)}</span>
          </div>
          <div className="summary-row total">
            <span>Total:</span>
            <span>${finalTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
