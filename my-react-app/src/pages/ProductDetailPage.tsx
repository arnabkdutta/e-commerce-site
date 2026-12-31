import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { productService } from '../services/api';
import { useCart } from '../contexts/CartContext';
import '../styles/ProductDetailPage.css';

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  images: Array<{ url: string; altText?: string }>;
  inventory: { quantity: number; sku?: string };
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
  const [activeImage, setActiveImage] = useState(0);
  const { addToCart } = useCart();

  useEffect(() => {
    let active = true;
    const fetchProduct = async () => {
      setLoading(true);
      setError('');
      setProduct(null);
      setQuantity(1);
      setActiveImage(0);
      if (!id) {
        setError('We couldn’t find that product.');
        setLoading(false);
        return;
      }

      try {
        const response = await productService.getById(id);
        if (active) {
          const productData = response.data?.data;
          if (productData) setProduct(productData);
          else setError('We couldn’t find that product.');
        }
      } catch (err: any) {
        if (active) setError(err.response?.data?.message || 'We couldn’t load this find right now.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProduct();
    return () => { active = false; };
  }, [id]);

  if (loading) return <div className="product-detail-feedback" role="status"><span className="product-detail-loader" />Finding the details…</div>;
  if (error || !product) {
    return (
      <section className="product-detail-feedback product-detail-error" role="alert">
        <span className="detail-kicker">A LITTLE DETOUR</span>
        <h1>We couldn’t find that product.</h1>
        <p>{error || 'It may have moved on to a new home.'}</p>
        <Link to="/products" className="detail-primary-btn">Back to the collection <span aria-hidden="true">→</span></Link>
      </section>
    );
  }

  const stock = product.inventory?.quantity ?? 0;
  const image = product.images?.[activeImage];
  const handleAddToCart = () => {
    if (stock < 1 || quantity > stock) return;
    addToCart({
      productId: product._id,
      productName: product.name,
      price: product.price,
      quantity,
      image: image?.url,
    });
    navigate('/cart');
  };

  return (
    <div className="product-detail-page">
      <div className="detail-topline">
        <Link to="/products" className="detail-back-link"><span aria-hidden="true">←</span> Back to the collection</Link>
        <span className="detail-breadcrumb">ShopHub <span aria-hidden="true">/</span> {product.category}</span>
      </div>

      <div className="product-detail-layout">
        <section className="detail-gallery" aria-label={`${product.name} images`}>
          <div className="detail-main-image">
            {image ? (
              <img src={image.url} alt={image.altText || product.name} />
            ) : (
              <div className="detail-image-placeholder" aria-label="No product image available">s<span>.</span></div>
            )}
            <span className="image-edition-mark" aria-hidden="true">A GOOD FIND</span>
          </div>
          {product.images?.length > 1 && (
            <div className="detail-thumbnails" aria-label="Choose a product image">
              {product.images.map((productImage, index) => (
                <button
                  key={`${productImage.url}-${index}`}
                  type="button"
                  className={activeImage === index ? 'active' : ''}
                  aria-label={`Show image ${index + 1} of ${product.images.length}`}
                  aria-pressed={activeImage === index}
                  onClick={() => setActiveImage(index)}
                >
                  <img src={productImage.url} alt="" />
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="detail-copy" aria-labelledby="product-title">
          <span className="detail-kicker">{product.category}</span>
          <h1 id="product-title">{product.name}</h1>
          {product.rating?.count > 0 && (
            <div className="detail-rating" aria-label={`${product.rating.average.toFixed(1)} out of 5 from ${product.rating.count} reviews`}>
              <span aria-hidden="true">★</span><strong>{product.rating.average.toFixed(1)}</strong><span>({product.rating.count} reviews)</span>
            </div>
          )}

          <div className="detail-price-row">
            <span className="detail-price">${product.price.toFixed(2)}</span>
            <span className={`detail-stock ${stock > 0 ? 'available' : 'unavailable'}`}><i />{stock > 0 ? `${stock} available` : 'Currently unavailable'}</span>
          </div>

          <div className="detail-description">
            <span className="detail-section-label">A LITTLE ABOUT IT</span>
            <p>{product.description}</p>
          </div>

          <div className="detail-specifications">
            {product.inventory?.sku && <div><span>Item number</span><strong>{product.inventory.sku}</strong></div>}
            <div><span>Collection</span><strong>{product.category}</strong></div>
          </div>

          {product.tags?.length > 0 && (
            <div className="detail-tags" aria-label="Product tags">
              {product.tags.map((tag) => <span key={tag}>{tag}</span>)}
            </div>
          )}

          <div className="detail-purchase">
            <div className="detail-quantity">
              <span id="quantity-label">Quantity</span>
              <div className="quantity-stepper">
                <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button>
                <output aria-labelledby="quantity-label">{quantity}</output>
                <button type="button" aria-label="Increase quantity" disabled={quantity >= stock} onClick={() => setQuantity((value) => Math.min(stock, value + 1))}>+</button>
              </div>
            </div>
            <button type="button" className="detail-primary-btn detail-add-btn" disabled={stock < 1} onClick={handleAddToCart}>
              {stock > 0 ? 'Add to bag' : 'Out of stock'} {stock > 0 && <span aria-hidden="true">→</span>}
            </button>
          </div>

          <div className="detail-assurance">
            <span><i aria-hidden="true">✓</i> Secure checkout</span>
            <span><i aria-hidden="true">✓</i> Handpicked with care</span>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProductDetailPage;
