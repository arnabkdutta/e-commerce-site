import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orderService } from '../services/api';
import '../styles/OrderConfirmationPage.css';

interface Order {
  _id: string;
  orderNumber: string;
  status: string;
  items: Array<{ productName: string; quantity: number; price: number }>;
  pricing: { subtotal: number; tax: number; total: number };
  shippingAddress: any;
  createdAt: string;
}

const OrderConfirmationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const response = await orderService.getById(id!);
      const orderData = response.data?.data;
      if (orderData) {
        setOrder(orderData);
      } else {
        setError('Order not found');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch order');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!order) return <div className="error">Order not found</div>;

  return (
    <div className="order-confirmation-page">
      <div className="confirmation-container">
        <div className="success-message">
          <h1>✓ Order Placed Successfully!</h1>
          <p>Thank you for your purchase</p>
        </div>

        <div className="order-details">
          <div className="detail-section">
            <h2>Order Information</h2>
            <p>
              <strong>Order Number:</strong> {order.orderNumber}
            </p>
            <p>
              <strong>Order Date:</strong>{' '}
              {new Date(order.createdAt).toLocaleDateString()}
            </p>
            <p>
              <strong>Status:</strong>{' '}
              <span className="status">{order.status.toUpperCase()}</span>
            </p>
          </div>

          <div className="detail-section">
            <h2>Items Ordered</h2>
            <ul className="items-list">
              {order.items.map((item, idx) => (
                <li key={idx}>
                  <span>{item.productName}</span>
                  <span>
                    {item.quantity}x ${item.price.toFixed(2)}
                  </span>
                  <span>${(item.quantity * item.price).toFixed(2)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="detail-section">
            <h2>Shipping Address</h2>
            <p>{order.shippingAddress.street}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
              {order.shippingAddress.zipCode}
            </p>
          </div>

          <div className="detail-section price-summary">
            <h2>Order Total</h2>
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>${order.pricing.subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Tax:</span>
              <span>${order.pricing.tax.toFixed(2)}</span>
            </div>
            <div className="summary-row total">
              <span>Total:</span>
              <span>${order.pricing.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="next-steps">
          <h3>What's Next?</h3>
          <ol>
            <li>You will receive an email confirmation shortly</li>
            <li>Track your order status in "My Orders"</li>
            <li>Your order will be shipped within 2-3 business days</li>
          </ol>
        </div>

        <div className="action-buttons">
          <Link to="/orders" className="view-orders-btn">
            View My Orders
          </Link>
          <Link to="/products" className="continue-shopping-btn">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
