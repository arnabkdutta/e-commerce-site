import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { orderService } from '../services/api';
import '../styles/OrdersPage.css';

interface Order {
  _id: string;
  orderNumber: string;
  status: string;
  paymentStatus?: string;
  createdAt: string;
  pricing: { total: number };
  items: Array<{
    subtotal: number;
    productName: string;
    quantity: number;
  }>;
}

const OrdersPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  useEffect(() => {
    let active = true;
    if (!isAuthenticated) {
      navigate('/login');
      return () => { active = false; };
    }

    const fetchOrders = async () => {
      try {
        const response = await orderService.getMyOrders({ limit: 50 });
        if (active) setOrders(response.data?.data || []);
      } catch (err: any) {
        if (active) setError(err.response?.data?.message || 'We couldn’t load your orders right now.');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchOrders();
    return () => { active = false; };
  }, [isAuthenticated, navigate]);

  const handleCancelOrder = async (order: Order) => {
    if (cancellingId) return;
    if (!window.confirm(`Cancel order #${order.orderNumber}?`)) return;

    setCancellingId(order._id);
    setActionError('');
    setActionSuccess('');

    try {
      const response = await orderService.cancel(order._id);
      const nextStatus = response.data?.data?.status || 'cancelled';
      setOrders((current) =>
        current.map((item) =>
          item._id === order._id ? { ...item, status: nextStatus } : item
        )
      );
      setActionSuccess(
        order.paymentStatus === 'completed'
          ? `Order #${order.orderNumber} cancelled and product quantities restored.`
          : `Order #${order.orderNumber} cancelled.`
      );
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'We couldn’t cancel that order. Please try again.');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return <div className="orders-feedback" role="status"><span className="orders-loader" />Gathering your orders…</div>;
  }

  return (
    <div className="orders-page">
      <header className="orders-heading">
        <div>
          <span className="orders-kicker">YOUR SHOPHUB ACCOUNT</span>
          <h1>My orders</h1>
          <p>All your good finds, gathered in one place.</p>
        </div>
        {!error && orders.length > 0 && (
          <span className="orders-count">{orders.length} {orders.length === 1 ? 'order' : 'orders'}</span>
        )}
      </header>

      {actionSuccess && (
        <div className="orders-notice" role="status">{actionSuccess}</div>
      )}
      {actionError && (
        <div className="orders-notice error" role="alert">{actionError}</div>
      )}

      {error ? (
        <div className="orders-error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => window.location.reload()}>Try again</button>
        </div>
      ) : orders.length === 0 ? (
        <section className="no-orders" aria-labelledby="no-orders-title">
          <div className="no-orders-mark" aria-hidden="true">
            <svg viewBox="0 0 48 48"><path d="M11 17h26l2 25H9l2-25Z" /><path d="M18 18v-5a6 6 0 0 1 12 0v5" /></svg>
          </div>
          <span className="orders-kicker">NOTHING HERE JUST YET</span>
          <h2 id="no-orders-title">Your next favorite is out there.</h2>
          <p>Once you find something lovely, your order details will live here.</p>
          <Link to="/products" className="orders-primary-btn">Explore the collection <span aria-hidden="true">→</span></Link>
        </section>
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const statusClass = order.status.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            const statusLabel = order.status.replace(/[_-]/g, ' ');
            const orderDate = new Date(order.createdAt).toLocaleDateString(undefined, {
              year: 'numeric', month: 'short', day: 'numeric',
            });

            return (
              <article key={order._id} className="order-card">
                <div className="order-card-top">
                  <div className="order-card-number">
                    <span className="orders-kicker">ORDER NUMBER</span>
                    <h2>#{order.orderNumber}</h2>
                  </div>
                  <span className={`order-status-pill status-${statusClass}`}>{statusLabel}</span>
                </div>

                <div className="order-card-meta">
                  <span>Placed <strong>{orderDate}</strong></span>
                  <span>{order.items.length} {order.items.length === 1 ? 'item' : 'items'}</span>
                </div>

                <div className="order-card-items" aria-label="Order items">
                  {order.items.slice(0, 2).map((item, idx) => (
                    <p key={`${item.productName}-${idx}`}>
                      <span>{item.productName}</span><span>Qty {item.quantity}</span>
                    </p>
                  ))}
                  {order.items.length > 2 && <p className="order-more-items">+{order.items.length - 2} more in this order</p>}
                </div>

                <div className="order-card-bottom">
                  <div><span className="order-total-label">Order total</span><strong className="order-total">${order.pricing.total.toFixed(2)}</strong></div>
                  <div className="order-card-actions">
                    {['pending', 'confirmed'].includes(order.status.toLowerCase()) && (
                      <button
                        type="button"
                        className="order-cancel-btn"
                        disabled={cancellingId === order._id}
                        onClick={() => handleCancelOrder(order)}
                      >
                        {cancellingId === order._id ? 'Cancelling…' : 'Cancel order'}
                      </button>
                    )}
                    <Link to={`/order/${order._id}`} className="order-view-btn">View details <span aria-hidden="true">→</span></Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
