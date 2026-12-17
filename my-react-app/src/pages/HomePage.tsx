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
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await productService.getAll({ limit: 6 });
      setProducts(response.data?.data?.products || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-page">
      <div className="hero-section">
        <div className="hero-content">
          <h1>Welcome to ShopHub</h1>
          <p>Discover amazing products at great prices</p>
          <Link to="/products" className="cta-button">
            Shop Now
          </Link>
        </div>
      </div>

      <div className="featured-section">
        <h2>Featured Products</h2>
        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p className="error">{error}</p>
        ) : products.length === 0 ? (
          <p>No products available. Start by creating some products!</p>
        ) : (
          <div className="products-grid">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>

      <div className="features-section">
        <div className="feature">
          <h3>✓ Fast Delivery</h3>
          <p>Quick and reliable shipping</p>
        </div>
        <div className="feature">
          <h3>✓ Secure Payment</h3>
          <p>Safe and secure checkout</p>
        </div>
        <div className="feature">
          <h3>✓ Quality Products</h3>
          <p>Handpicked quality items</p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
