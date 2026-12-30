import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import '../styles/Navbar.css';

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);
  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  return (
    <header className="site-header">
      <div className="announcement-bar">
        <span>Thoughtful finds, delivered to your door</span>
        <Link to="/products">Discover the collection <span aria-hidden="true">→</span></Link>
      </div>
      <nav className="navbar" aria-label="Main navigation">
        <div className="navbar-container">
          <Link to="/" className="navbar-logo" aria-label="ShopHub home" onClick={closeMenu}>
            <span className="brand-mark" aria-hidden="true">s</span>
            <span>shophub<span className="brand-period">.</span></span>
          </Link>

          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="primary-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span />
            <span />
          </button>

          <div id="primary-menu" className={`navbar-menu ${menuOpen ? 'open' : ''}`}>
            <div className="navbar-links">
              <Link to="/" onClick={closeMenu}>Home</Link>
              <Link to="/products" onClick={closeMenu}>Shop all</Link>
              <Link to="/products" onClick={closeMenu}>New & noteworthy</Link>
            </div>

            <div className="navbar-auth">
              {isAuthenticated ? (
                <>
                  <Link to="/orders" className="account-link" onClick={closeMenu}>
                    {user?.firstName ? `Hi, ${user.firstName}` : 'My orders'}
                  </Link>
                  <button className="logout-btn" type="button" onClick={handleLogout}>Log out</button>
                </>
              ) : (
                <Link to="/login" className="account-link" onClick={closeMenu}>Sign in</Link>
              )}
              <Link to="/cart" className="cart-link" aria-label={`Shopping bag, ${itemCount} items`} onClick={closeMenu}>
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M5.5 8.5h13l1 12h-15l1-12Z" />
                  <path d="M9 9V6a3 3 0 0 1 6 0v3" />
                </svg>
                <span className="cart-label">Bag</span>
                <span className="cart-badge">{itemCount}</span>
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
