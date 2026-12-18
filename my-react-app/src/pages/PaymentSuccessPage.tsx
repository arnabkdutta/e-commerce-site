import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { orderService } from '../services/api';
import '../styles/PaymentSuccessPage.css';

interface Order {
  _id: string;
  status: string;
  paymentStatus: string;
  pricing: {
    total: number;
    subtotal: number;
    tax: number;
    shipping: number;
  };
  items: Array<{
    productName: string;
    quantity: number;
    price: number;
  }>;
  createdAt: string;
  paymentDetails?: {
    transactionId: string;
    processedAt: string;
  };
}

const PaymentSuccessPage: React.FC = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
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

    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="payment-success-page">
        <div className="loading">Loading order details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="payment-success-page">
        <div className="error-container">
          <div className="error-icon">✕</div>
          <h1>Oops! Something went wrong</h1>
          <p>{error}</p>
          <button onClick={() => navigate('/checkout')} className="retry-btn">
            Return to Checkout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-success-page">
      <div className="success-container">
        <div className="success-icon">✓</div>
        <h1>Payment Successful!</h1>
        <p className="confirmation-message">Thank you for your purchase</p>

        {order && (
          <div className="order-details">
            <div className="detail-section">
              <h2>Order Confirmation</h2>
              <div className="detail-row">
                <span className="label">Order ID:</span>
                <span className="value">{order._id}</span>
              </div>
              <div className="detail-row">
                <span className="label">Status:</span>
                <span className="value status confirmed">{order.status.toUpperCase()}</span>
              </div>
              <div className="detail-row">
                <span className="label">Payment Status:</span>
                <span className="value payment-status completed">{order.paymentStatus.toUpperCase()}</span>
              </div>
              {order.paymentDetails && (
                <div className="detail-row">
                  <span className="label">Transaction ID:</span>
                  <span className="value">{order.paymentDetails.transactionId}</span>
                </div>
              )}
              <div className="detail-row">
                <span className="label">Order Date:</span>
                <span className="value">{new Date(order.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="detail-section">
              <h2>Items Ordered</h2>
              {order.items.map((item, index) => (
                <div key={index} className="item-row">
                  <div className="item-info">
                    <span className="item-name">{item.productName}</span>
                    <span className="item-qty">Qty: {item.quantity}</span>
                  </div>
                  <span className="item-price">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="detail-section">
              <h2>Order Total</h2>
              <div className="detail-row">
                <span className="label">Subtotal:</span>
                <span className="value">${order.pricing.subtotal.toFixed(2)}</span>
              </div>
              <div className="detail-row">
                <span className="label">Tax:</span>
                <span className="value">${order.pricing.tax.toFixed(2)}</span>
              </div>
              <div className="detail-row">
                <span className="label">Shipping:</span>
                <span className="value">${order.pricing.shipping.toFixed(2)}</span>
              </div>
              <div className="detail-row total">
                <span className="label">Total:</span>
                <span className="value">${order.pricing.total.toFixed(2)}</span>
              </div>
            </div>

            <div className="actions">
              <button onClick={() => navigate('/products')} className="continue-btn">
                Continue Shopping
              </button>
              <button onClick={() => navigate(`/my-orders`)} className="orders-btn">
                View My Orders
              </button>
            </div>

            <div className="email-confirmation">
              <p>A confirmation email has been sent to your email address with order details and tracking information.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentSuccessPage;
