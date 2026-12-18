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
  const [googlePayToken, setGooglePayToken] = useState<string | null>(null);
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

    const finalAmount = (total * 1.1).toFixed(2);
    try {
      const button = await createGooglePayButton(
        finalAmount,
        (token) => {
          setGooglePayToken(token);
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

    const finalAmount = (total * 1.1).toFixed(2);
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

    if (formData.paymentMethod === 'google_pay' && !googlePayToken) {
      setError('Please complete Google Pay payment');
      return;
    }

    if (formData.paymentMethod === 'paypal' && !paypalToken) {
      setError('Please complete PayPal payment');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Step 1: Create order (order will be in pending payment status)
      const orderItems = items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      }));

      const orderData = {
        items: orderItems,
        shippingAddress: {
          street: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
        },
        paymentMethod: formData.paymentMethod,
        ...(formData.paymentMethod === 'google_pay' && { paymentToken: googlePayToken }),
        ...(formData.paymentMethod === 'paypal' && { paymentToken: paypalToken }),
      };

      const orderResponse = await orderService.create(orderData);
      const orderId = orderResponse.data?.data?._id;

      if (!orderId) {
        setError('Failed to retrieve order ID');
        setLoading(false);
        return;
      }

      // Step 2: Process payment
      const paymentData = {
        orderId,
        paymentMethod: formData.paymentMethod,
        ...(googlePayToken && { paymentToken: googlePayToken }),
      };

      const paymentResponse = await orderService.processPayment(paymentData);

      // Step 3: Check payment status
      if (paymentResponse.data?.data?.paymentStatus === 'completed') {
        // Payment successful - inventory will be deducted by backend
        clearCart();
        navigate(`/payment-success/${orderId}`);
      } else {
        // Payment failed - show error but keep order for retry
        setError(paymentResponse.data?.message || 'Payment failed. Please try again.');
        navigate(`/payment-failed/${orderId}`);
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'An error occurred. Please try again.';
      setError(errorMsg);
      setLoading(false);
    }
  };

  const tax = total * 0.1;
  const finalTotal = total + tax;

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
              <option value="credit_card">Credit Card</option>
              <option value="debit_card">Debit Card</option>
              {paypalAvailable && <option value="paypal">PayPal</option>}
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

            <button type="submit" className="place-order-btn" disabled={loading}>
              {loading ? 'Placing Order...' : 'Place Order'}
            </button>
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
