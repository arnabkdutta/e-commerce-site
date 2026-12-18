import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productService } from '../services/api';
import { useCart } from '../contexts/CartContext';
import '../styles/ProductDetailPage.css';

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  cost: number;
  category: string;
  images: Array<{ url: string; altText: string }>;
  inventory: { quantity: number; sku: string };
  rating: { average: number; count: number };
  tags: string[];
}

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [mainImage, setMainImage] = useState('');
  const { addToCart } = useCart();

  useEffect(() => {
    if (id) fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await productService.getById(id!);
      const productData = response.data?.data;      
      if (productData) {
        setProduct(productData);
        if (productData.images?.length > 0) {
          setMainImage(productData.images[0].url);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch product');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (product) {
      addToCart({
        productId: product._id,
        productName: product.name,
        price: product.price,
        quantity,
        image: mainImage,
      });
      navigate('/cart');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!product) return <div className="error">Product not found</div>;

  return (
    <div className="product-detail-page">
      <button className="back-button" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="product-container">
        <div className="images-section">
          <div className="main-image">
            <img src={mainImage} alt={product.name} />
          </div>
          {product.images.length > 1 && (
            <div className="thumbnail-images">
              {product.images.map((img, idx) => (
                <img
                  key={idx}
                  src={img.url}
                  alt={img.altText}
                  onClick={() => setMainImage(img.url)}
                  className={mainImage === img.url ? 'active' : ''}
                />
              ))}
            </div>
          )}
        </div>

        <div className="details-section">
          <h1>{product.name}</h1>

          <div className="rating">
            <span className="stars">★ {product.rating.average}</span>
            <span className="reviews">({product.rating.count} reviews)</span>
          </div>

          <div className="price-section">
            <h2 className="price">${product.price.toFixed(2)}</h2>
            <p className="category">{product.category}</p>
          </div>

          <p className="description">{product.description}</p>

          <div className="product-info">
            <p>
              <strong>SKU:</strong> {product.inventory.sku}
            </p>
            <p>
              <strong>In Stock:</strong>
              <span className={product.inventory.quantity > 0 ? 'in-stock' : 'out-stock'}>
                {product.inventory.quantity > 0 ? `${product.inventory.quantity} items` : 'Out of Stock'}
              </span>
            </p>
            {product.tags && product.tags.length > 0 && (
              <p>
                <strong>Tags:</strong>
                <div className="tags">
                  {product.tags.map((tag, idx) => (
                    <span key={idx} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </p>
            )}
          </div>

          <div className="purchase-section">
            <div className="quantity-selector">
              <label>Quantity:</label>
              <input
                type="number"
                min="1"
                max={product.inventory.quantity}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
              />
            </div>
            <button
              className="add-to-cart-btn"
              onClick={handleAddToCart}
              disabled={product.inventory.quantity === 0}
            >
              {product.inventory.quantity > 0 ? 'Add to Cart' : 'Out of Stock'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
