import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orderService } from '../services/api';
import '../styles/OrderConfirmationPage.css';

interface ShippingAddress {
  fullName?: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country?: string;
}

interface Order {
  _id: string;
  orderNumber: string;
  status: string;
  items: Array<{ productName: string; quantity: number; price: number }>;
  pricing: { subtotal: number; tax: number; shipping?: number; discount?: number; total: number };
  shippingAddress: ShippingAddress;
  createdAt: string;
}

const OrderConfirmationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const fetchOrder = async () => {
      if (!id) {
        setError('We could not find that order.');
        setLoading(false);
        return;
      }

      try {
        const response = await orderService.getById(id);
        const orderData = response.data?.data;
        if (active) {
          if (orderData) setOrder(orderData);
          else setError('We could not find that order.');
        }
      } catch (err: any) {
        if (active) setError(err.response?.data?.message || 'We could not load this order right now.');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchOrder();
    return () => { active = false; };
  }, [id]);

  if (loading) {
    return <div className="confirmation-feedback" role="status"><span className="confirmation-loader" />Gathering your order details…</div>;
  }

  if (error || !order) {
    return (
      <section className="confirmation-feedback confirmation-error" role="alert">
        <span className="cart-kicker">ORDER UPDATE</span>
        <h1>We couldn’t find that order.</h1>
        <p>{error || 'Please check your orders for the latest details.'}</p>
        <Link to="/orders" className="confirmation-primary-btn">View my orders <span aria-hidden="true">→</span></Link>
      </section>
    );
  }

  const orderDate = new Date(order.createdAt).toLocaleDateString(undefined, {
    year: 'numeric', month: 'long', day: 'numeric',
  });
  const statusLabel = order.status.replace(/[_-]/g, ' ');
  const address = order.shippingAddress;

  return (
    <div className="order-confirmation-page">
      <section className="confirmation-hero" aria-labelledby="confirmation-title" aria-live="polite">
        <div className="confirmation-check" aria-hidden="true">
          <svg viewBox="0 0 32 32"><path d="m8 16.5 5.2 5.2L24 10.8" /></svg>
        </div>
        <span className="cart-kicker">THAT’S A WRAP</span>
        <h1 id="confirmation-title">Your order is in good hands.</h1>
        <p>Thank you for choosing ShopHub. We’ll take it from here.</p>
        <div className="confirmation-order-number">ORDER <strong>#{order.orderNumber}</strong></div>
      </section>

      <div className="confirmation-layout">
        <section className="confirmation-card confirmation-items" aria-labelledby="items-title">
          <div className="confirmation-card-heading">
            <div><span className="confirmation-eyebrow">THE GOOD STUFF</span><h2 id="items-title">In your order</h2></div>
            <span>{order.items.length} {order.items.length === 1 ? 'item' : 'items'}</span>
          </div>
          <ul className="confirmed-items-list">
            {order.items.map((item, idx) => (
              <li key={`${item.productName}-${idx}`}>
                <div className="confirmed-item-mark" aria-hidden="true">s<span>.</span></div>
                <div className="confirmed-item-info">
                  <h3>{item.productName}</h3>
                  <p>Qty {item.quantity} <span>·</span> ${item.price.toFixed(2)} each</p>
                </div>
                <strong>${(item.quantity * item.price).toFixed(2)}</strong>
              </li>
            ))}
          </ul>
          <div className="confirmation-totals">
            <div><span>Subtotal</span><span>${order.pricing.subtotal.toFixed(2)}</span></div>
            <div><span>Tax</span><span>${order.pricing.tax.toFixed(2)}</span></div>
            <div>
              <span>Shipping</span>
              <span>{order.pricing.shipping ? `$${order.pricing.shipping.toFixed(2)}` : 'Free'}</span>
            </div>
            {order.pricing.discount ? (
              <div><span>Discount</span><span>−${order.pricing.discount.toFixed(2)}</span></div>
            ) : null}
            <div className="confirmation-grand-total"><span>Order total</span><strong>${order.pricing.total.toFixed(2)}</strong></div>
          </div>
        </section>

        <aside className="confirmation-side-column">
          <section className="confirmation-card order-meta-card" aria-labelledby="order-meta-title">
            <span className="confirmation-eyebrow">THE DETAILS</span>
            <h2 id="order-meta-title">Order information</h2>
            <dl className="order-meta-list">
              <div><dt>Order number</dt><dd>#{order.orderNumber}</dd></div>
              <div><dt>Placed on</dt><dd>{orderDate}</dd></div>
              <div><dt>Status</dt><dd><span className={`confirmation-status status-${order.status.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>{statusLabel}</span></dd></div>
            </dl>
          </section>

          <section className="confirmation-card shipping-card" aria-labelledby="shipping-title">
            <span className="confirmation-eyebrow">ON ITS WAY TO</span>
            <h2 id="shipping-title">Shipping address</h2>
            <address>
              {address.fullName && <strong>{address.fullName}</strong>}
              <span>{address.street}</span>
              <span>{address.city}, {address.state} {address.zipCode}</span>
              {address.country && <span>{address.country}</span>}
            </address>
          </section>
        </aside>
      </div>

      <section className="confirmation-next-steps" aria-labelledby="next-steps-title">
        <div className="next-steps-intro">
          <span className="confirmation-eyebrow">WHAT HAPPENS NEXT</span>
          <h2 id="next-steps-title">We’ll keep you in the loop.</h2>
        </div>
        <div className="next-step"><span>01</span><p>We’ll send an order update to your account email.</p></div>
        <div className="next-step"><span>02</span><p>Follow the latest status any time from your orders.</p></div>
      </section>

      <div className="confirmation-actions">
        <Link to={`/order/${order._id}`} className="confirmation-primary-btn">View order details <span aria-hidden="true">→</span></Link>
        <Link to="/products" className="confirmation-secondary-btn"><span aria-hidden="true">←</span> Back to shopping</Link>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
