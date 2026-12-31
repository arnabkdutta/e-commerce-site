import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/ProductCard.css';

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category?: string;
  images: Array<{ url: string }>;
  rating: { average: number; count?: number };
}

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const imageUrl = product.images?.[0]?.url;

  return (
    <Link to={`/product/${product._id}`} className="product-card">
      <div className="product-card-image">
        {imageUrl ? (
          <img src={imageUrl} alt={product.name} loading="lazy" />
        ) : (
          <div className="product-card-placeholder" aria-hidden="true">s<span>.</span></div>
        )}
        <span className="product-card-quickview">View find <span aria-hidden="true">↗</span></span>
      </div>
      <div className="product-card-info">
        {product.category && <span className="product-card-category">{product.category}</span>}
        <h3>{product.name}</h3>
        <p className="product-card-description">{product.description}</p>
        <div className="product-card-footer">
          <span className="product-card-price">${product.price.toFixed(2)}</span>
          {product.rating?.count ? (
            <span className="product-card-rating"><span aria-hidden="true">★</span> {product.rating.average.toFixed(1)} <span className="product-card-review-count">({product.rating.count})</span></span>
          ) : null}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
