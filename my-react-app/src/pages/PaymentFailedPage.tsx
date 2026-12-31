import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { orderService } from '../services/api';
import { createGooglePayButton, isGooglePayAvailable } from '../utils/googlePayUtil';
import { createPayPalButton, isPayPalAvailable, renderPayPalButton } from '../utils/paypalUtil';
import '../styles/PaymentFailedPage.css';

interface Order {
  _id: string;
  status: string;
  paymentStatus: string;
  pricing: {
    total: number;
  };
  items: Array<{
    productName: string;
    quantity: number;
    price: number;
  }>;
}

const PaymentFailedPage: React.FC = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const initialError = (location.state as { error?: string } | null)?.error || '';
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [error, setError] = useState(initialError);
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [googlePayToken, setGooglePayToken] = useState<string | null>(null);
  const [paypalToken, setPaypalToken] = useState<string | null>(null);
  const [googlePayAvailable, setGooglePayAvailable] = useState(false);
  const [paypalAvailable, setPaypalAvailable] = useState(false);
  const googlePayButtonRef = useRef<HTMLDivElement>(null);
  const paypalButtonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchOrderDetails();
    checkGooglePayAvailability();
    checkPayPalAvailability();
  }, [orderId]);

  useEffect(() => {
    if (paymentMethod === 'google_pay' && googlePayAvailable && order && googlePayButtonRef.current) {
      initializeGooglePayButton();
    }
  }, [paymentMethod, googlePayAvailable, order]);

  useEffect(() => {
    if (paymentMethod === 'paypal' && paypalAvailable && order && paypalButtonRef.current) {
      initializePayPalButton();
    }
  }, [paymentMethod, paypalAvailable, order]);

  const fetchOrderDetails = async () => {
    if (!orderId) {
      setError('Order ID not found');
      setLoading(false);
      return;
    }

    try {
      const response = await orderService.getById(orderId);
      setOrder(response.data?.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  const checkGooglePayAvailability = async () => {
    const available = await isGooglePayAvailable();
    setGooglePayAvailable(available);
  };

  const checkPayPalAvailability = () => {
    const available = isPayPalAvailable();
    setPaypalAvailable(available);
  };

  const initializeGooglePayButton = async () => {
    if (!googlePayButtonRef.current || !order) return;

    const finalAmount = order.pricing.total.toFixed(2);
    try {
      const button = await createGooglePayButton(
        finalAmount,
        (token) => {
          setGooglePayToken(token);
          setError('');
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
    if (!paypalButtonRef.current || !order) return;

    const finalAmount = order.pricing.total.toFixed(2);
    try {
      const button = createPayPalButton(
        finalAmount,
        (token) => {
          setPaypalToken(token);
          setError('');
        },
        (errorMsg) => {
          setError(errorMsg);
        }
      );

      if (button && paypalButtonRef.current) {
        paypalButtonRef.current.innerHTML = '';
        const rendered = renderPayPalButton('paypal-failed-button-container', button);
        if (!rendered) {
          setError('Failed to render PayPal button');
        }
      }
    } catch (err) {
      setError('Failed to initialize PayPal');
    }
  };

  const handlePaymentMethodChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPaymentMethod(e.target.value);
    setGooglePayToken(null);
    setPaypalToken(null);
    setError('');
  };

  const handleRetryPayment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (paymentMethod === 'google_pay' && !googlePayToken) {
      setError('Please complete Google Pay payment');
      return;
    }

    if (paymentMethod === 'paypal' && !paypalToken) {
      setError('Please complete PayPal payment');
      return;
    }

    setRetrying(true);
    setError('');

    try {
      const paymentToken =
        paymentMethod === 'paypal'
          ? paypalToken || undefined
          : paymentMethod === 'google_pay'
            ? googlePayToken || undefined
            : undefined;
      const response = await orderService.retryPayment(orderId!, {
        paymentMethod,
        paymentToken,
      });

      if (response.data?.data?.paymentStatus === 'completed') {
        navigate(`/payment-success/${orderId}`);
      } else {
        setError('Payment retry failed. Please try again.');
      }
    } catch (err: any) {
      setError(
        err.response?.data?.errors?.payment ||
          err.response?.data?.message ||
          'Failed to process payment retry'
      );
    } finally {
      setRetrying(false);
    }
  };

  if (loading) {
    return (
      <div className="payment-failed-page">
        <div className="loading">Loading order details...</div>
      </div>
    );
  }

  return (
    <div className="payment-failed-page">
      <div className="failed-container">
        <div className="failed-icon">✕</div>
        <h1>Payment Failed</h1>
        <p className="message">Unfortunately, your payment could not be processed. Please try again.</p>

        {order && order.paymentStatus === 'completed' && (
          <div className="retry-section">
            <p>This order has already been paid.</p>
            <button onClick={() => navigate(`/payment-success/${orderId}`)} className="retry-btn">
              View Payment Confirmation
            </button>
          </div>
        )}

        {order && order.paymentStatus !== 'completed' && (
          <div className="retry-section">
            <div className="order-info">
              <h3>Order Details</h3>
              <p>Order ID: <strong>{order._id}</strong></p>
              <p>Amount: <strong>${order.pricing.total.toFixed(2)}</strong></p>
            </div>

            {order.status === 'cancelled' ? (
              <p className="error">This order has been cancelled and cannot be retried.</p>
            ) : (
              <form onSubmit={handleRetryPayment}>
                <h3>Retry Payment</h3>
                <select value={paymentMethod} onChange={handlePaymentMethodChange}>
                  <option value="credit_card">Credit Card</option>
                  <option value="debit_card">Debit Card</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  {paypalAvailable && <option value="paypal">PayPal</option>}
                  {googlePayAvailable && <option value="google_pay">Google Pay</option>}
                </select>

                {paymentMethod === 'google_pay' && (
                  <div className="google-pay-container">
                    <div ref={googlePayButtonRef} className="google-pay-button"></div>
                    {googlePayToken && <p className="token-ready">Google Pay authorized — click Retry Payment to finish.</p>}
                  </div>
                )}

                {paymentMethod === 'paypal' && (
                  <div className="paypal-container">
                    <div ref={paypalButtonRef} id="paypal-failed-button-container" className="paypal-button"></div>
                    {paypalToken && <p className="token-ready">PayPal authorized — click Retry Payment to finish.</p>}
                  </div>
                )}

                {error && <p className="error">{error}</p>}

                <button type="submit" disabled={retrying} className="retry-btn">
                  {retrying ? 'Processing...' : 'Retry Payment'}
                </button>
              </form>
            )}

            <div className="actions">
              <button onClick={() => navigate('/checkout')} className="back-btn">
                Return to Checkout
              </button>
              <button onClick={() => navigate('/products')} className="cancel-btn">
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentFailedPage;
