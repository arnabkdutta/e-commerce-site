import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { orderService } from '../services/api';
import '../styles/OrderDetailsPage.css';

interface OrderDetails {
  _id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
  items: Array<{
    _id?: string;
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    subtotal: number;
  }>;
  pricing: {
    subtotal: number;
    tax: number;
    shipping: number;
    discount: number;
    total: number;
  };
  shippingAddress: {
    fullName?: string;
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
    phone?: string;
  };
  paymentDetails?: {
    transactionId?: string;
    processedAt?: string;
  };
}

const money = (amount = 0) => `$${amount.toFixed(2)}`;

const OrderDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  useEffect(() => {
    let active = true;

    const fetchOrder = async () => {
      if (!id) {
        setError('Order not found.');
        setLoading(false);
        return;
      }

      try {
        const response = await orderService.getById(id);
        if (active) setOrder(response.data?.data || null);
      } catch (err: any) {
        if (active) setError(err.response?.data?.message || 'Could not load this order.');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchOrder();
    return () => {
      active = false;
    };
  }, [id]);

  const handleCancelOrder = async () => {
    if (!order || cancelling) return;
    if (!window.confirm(`Cancel order #${order.orderNumber}?`)) return;

    setCancelling(true);
    setActionError('');
    setActionSuccess('');

    try {
      const response = await orderService.cancel(order._id);
      const updatedOrder = response.data?.data;
      setOrder((current) =>
        current
          ? {
              ...current,
              status: updatedOrder?.status || 'cancelled',
            }
          : current
      );
      setActionSuccess(
        order.paymentStatus === 'completed'
          ? 'Order cancelled and product quantities have been restored.'
          : 'Order cancelled successfully.'
      );
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Could not cancel this order. Please try again.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return <div className="order-details-state">Loading order details…</div>;
  }

  if (error || !order) {
    return (
      <section className="order-details-state order-details-error">
        <h1>Order details unavailable</h1>
        <p>{error || 'We could not find this order.'}</p>
        <Link to="/orders" className="order-details-back">Back to My Orders</Link>
      </section>
    );
  }

  const address = order.shippingAddress || {};
  const canCancel = ['pending', 'confirmed'].includes(order.status.toLowerCase());

  return (
    <main className="order-details-page">
      <Link to="/orders" className="order-details-back">← Back to My Orders</Link>

      <header className="order-details-header">
        <div>
          <p className="order-details-eyebrow">Order details</p>
          <h1>Order #{order.orderNumber}</h1>
          <p className="order-details-date">
            Placed {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="order-details-statuses">
          <span className={`order-detail-badge ${order.status.toLowerCase()}`}>
            {order.status}
          </span>
          <span className={`order-detail-badge payment-${order.paymentStatus.toLowerCase()}`}>
            Payment {order.paymentStatus}
          </span>
        </div>
      </header>

      {actionSuccess && (
        <p className="order-details-feedback success" role="status">{actionSuccess}</p>
      )}
      {actionError && (
        <p className="order-details-feedback error" role="alert">{actionError}</p>
      )}

      <div className="order-details-layout">
        <section className="order-details-card order-details-items">
          <h2>Items</h2>
          {order.items.map((item, index) => (
            <article className="order-detail-item" key={item._id || `${item.productId}-${index}`}>
              <div className="order-detail-item-info">
                <h3>{item.productName}</h3>
                <p>Quantity: {item.quantity} · {money(item.price)} each</p>
              </div>
              <strong>{money(item.subtotal ?? item.price * item.quantity)}</strong>
            </article>
          ))}
        </section>

        <aside className="order-details-sidebar">
          <section className="order-details-card">
            <h2>Shipping address</h2>
            <address>
              {address.fullName && <span>{address.fullName}</span>}
              {address.street && <span>{address.street}</span>}
              {(address.city || address.state || address.zipCode) && (
                <span>{[address.city, address.state, address.zipCode].filter(Boolean).join(', ')}</span>
              )}
              {address.country && <span>{address.country}</span>}
              {address.phone && <span>{address.phone}</span>}
            </address>
          </section>

          <section className="order-details-card">
            <h2>Payment</h2>
            <p className="order-detail-capitalize">{order.paymentMethod.replace(/_/g, ' ')}</p>
            {order.paymentDetails?.transactionId && (
              <p className="order-detail-muted">Transaction: {order.paymentDetails.transactionId}</p>
            )}
          </section>

          <section className="order-details-card order-details-totals">
            <h2>Summary</h2>
            <div><span>Subtotal</span><span>{money(order.pricing.subtotal)}</span></div>
            <div><span>Tax</span><span>{money(order.pricing.tax)}</span></div>
            <div><span>Shipping</span><span>{order.pricing.shipping ? money(order.pricing.shipping) : 'Free'}</span></div>
            {order.pricing.discount > 0 && (
              <div><span>Discount</span><span>−{money(order.pricing.discount)}</span></div>
            )}
            <div className="order-details-grand-total"><strong>Total</strong><strong>{money(order.pricing.total)}</strong></div>
          </section>

          {canCancel && (
            <section className="order-details-card order-details-actions">
              <button
                type="button"
                className="order-cancel-btn"
                disabled={cancelling}
                onClick={handleCancelOrder}
              >
                {cancelling ? 'Cancelling order…' : 'Cancel order'}
              </button>
            </section>
          )}
        </aside>
      </div>
    </main>
  );
};

export default OrderDetailsPage;
