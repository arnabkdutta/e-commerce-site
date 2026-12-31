import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import '../styles/CartPage.css';

const CartPage: React.FC = () => {
  const { items, itemCount, removeFromCart, updateQuantity, clearCart, total } = useCart();
  const tax = total * 0.1;
  const shipping = total > 100 ? 0 : 10;
  const orderTotal = total + tax + shipping;

  if (items.length === 0) {
    return (
      <section className="cart-page empty-cart" aria-labelledby="cart-title">
        <span className="cart-kicker">YOUR SHOPPING BAG</span>
        <div className="empty-cart-mark" aria-hidden="true">
          <svg viewBox="0 0 48 48"><path d="M11 17h26l2 25H9l2-25Z" /><path d="M18 18v-5a6 6 0 0 1 12 0v5" /></svg>
        </div>
        <h1 id="cart-title">A little room for something lovely.</h1>
        <p>Your bag is waiting for its first good find.</p>
        <Link to="/products" className="cart-primary-btn">Explore the collection <span aria-hidden="true">→</span></Link>
      </section>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-heading">
        <div>
          <span className="cart-kicker">YOUR SHOPPING BAG</span>
          <h1 id="cart-title">A few good finds</h1>
        </div>
        <span className="cart-count" aria-live="polite">{itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
      </div>

      <div className="cart-layout">
        <section className="cart-items" aria-label="Items in your shopping bag">
          <div className="cart-list-heading" aria-hidden="true">
            <span>Your items</span>
            <span>Quantity</span>
            <span>Amount</span>
          </div>

          {items.map((item) => (
            <article className="cart-item" key={item.productId}>
              <div className="cart-product">
                {item.image ? (
                  <img className="cart-product-image" src={item.image} alt={item.productName} />
                ) : (
                  <div className="cart-product-placeholder" aria-hidden="true">s<span>.</span></div>
                )}
                <div className="cart-product-details">
                  <h2>{item.productName}</h2>
                  <p className="cart-unit-price">${item.price.toFixed(2)} <span>each</span></p>
                  <button
                    type="button"
                    className="cart-remove-btn"
                    aria-label={`Remove ${item.productName} from your bag`}
                    onClick={() => removeFromCart(item.productId)}
                  >
                    <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 6h11M8 6V4.5h4V6m2.5 0-.6 10h-7.8L5.5 6m3 2.5v5m3-5v5" /></svg>
                    Remove
                  </button>
                </div>
              </div>

              <div className="cart-quantity" aria-label={`Quantity for ${item.productName}`}>
                <button
                  type="button"
                  aria-label={`Decrease ${item.productName} quantity`}
                  disabled={item.quantity <= 1}
                  onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                >−</button>
                <span aria-live="polite">{item.quantity}</span>
                <button
                  type="button"
                  aria-label={`Increase ${item.productName} quantity`}
                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                >+</button>
              </div>

              <div className="cart-line-total">${(item.price * item.quantity).toFixed(2)}</div>
            </article>
          ))}

          <div className="cart-list-footer">
            <Link to="/products" className="cart-back-link"><span aria-hidden="true">←</span> Keep browsing</Link>
            <button
              type="button"
              className="cart-clear-btn"
              onClick={() => {
                if (window.confirm('Remove all items from your bag?')) clearCart();
              }}
            >
              Clear bag
            </button>
          </div>
        </section>

        <aside className="cart-summary" aria-labelledby="summary-title">
          <div className="summary-heading">
            <h2 id="summary-title">The little details</h2>
            <span>{itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
          </div>
          <div className="summary-row"><span>Subtotal</span><span>${total.toFixed(2)}</span></div>
          <div className="summary-row">
            <span>Shipping</span>
            <span className={shipping === 0 ? 'summary-free' : undefined}>
              {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
            </span>
          </div>
          <div className="summary-row"><span>Estimated tax</span><span>${tax.toFixed(2)}</span></div>
          <div className="summary-row summary-total"><span>Total</span><span>${orderTotal.toFixed(2)}</span></div>
          <p className="tax-note">Taxes calculated at 10%. Free shipping on orders over $100.</p>

          <Link to="/checkout" className="cart-primary-btn cart-checkout-btn">Continue to checkout <span aria-hidden="true">→</span></Link>
          <div className="cart-secure-note">
            <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="8" width="12" height="9" rx="1.5" /><path d="M6.5 8V5.5a3.5 3.5 0 0 1 7 0V8m-3.5 4v2" /></svg>
            <span>Secure checkout, always</span>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CartPage;
