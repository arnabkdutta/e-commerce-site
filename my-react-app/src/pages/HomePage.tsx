import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../services/api';
import ProductCard from '../components/ProductCard';
import '../styles/HomePage.css';

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  images: Array<{ url: string }>;
  rating: { average: number };
}

const HomePage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await productService.getAll({ limit: 6 });
        setProducts(response.data?.data || []);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch products');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <div className="home-page">
      <section className="hero-section" aria-labelledby="home-heading">
        <img className="hero-image" src="/images/shophub-home-hero.png" alt="A considered edit of everyday essentials in warm neutral tones" />
        <div className="hero-wash" aria-hidden="true" />
        <div className="hero-content">
          <span className="hero-eyebrow">THE EVERYDAY EDIT · 01</span>
          <h1 id="home-heading">Good things<br />find their way <em>home.</em></h1>
          <p>Useful, lovely things for the days that make up a life. Meet your new everyday favorites.</p>
          <div className="hero-actions">
            <Link to="/products" className="cta-button">Explore the collection <span aria-hidden="true">→</span></Link>
            <Link to="#featured" className="hero-secondary-link">See what’s new <span aria-hidden="true">↓</span></Link>
          </div>
          <div className="hero-note"><span className="hero-note-dot" /> A little more considered, every day</div>
        </div>
        <div className="hero-index" aria-hidden="true"><span>01</span><i />03</div>
      </section>

      <section id="featured" className="featured-section">
        <div className="section-heading">
          <div><span className="section-kicker">A FEW GOOD FINDS</span><h2>Worth a closer look</h2></div>
          <Link to="/products" className="section-link">View everything <span aria-hidden="true">↗</span></Link>
        </div>
        {loading ? (
          <p className="loading">Finding your favorites…</p>
        ) : error ? (
          <p className="error">{error}</p>
        ) : products.length === 0 ? (
          <p className="empty-products">Nothing on the shelf just yet. Check back soon.</p>
        ) : (
          <div className="products-grid">
            {products.map((product) => <ProductCard key={product._id} product={product} />)}
          </div>
        )}
      </section>

      <section className="features-section" aria-label="Shopping benefits">
        <div className="feature">
          <span className="feature-number">01</span>
          <h3>At your door, soon</h3>
          <p>Quick and reliable shipping</p>
        </div>
        <div className="feature">
          <span className="feature-number">02</span>
          <h3>Checkout with ease</h3>
          <p>Safe and secure checkout</p>
        </div>
        <div className="feature">
          <span className="feature-number">03</span>
          <h3>Chosen with care</h3>
          <p>Handpicked quality items</p>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
