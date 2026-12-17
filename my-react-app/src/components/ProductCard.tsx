import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/ProductCard.css';

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  images: Array<{ url: string }>;
  rating: { average: number };
}

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const imageUrl =
    product.images && product.images.length > 0
      ? product.images[0].url
      : 'https://via.placeholder.com/200?text=No+Image';

  return (
    <Link to={`/product/${product._id}`} className="product-card">
      <div className="product-image">
        <img src={imageUrl} alt={product.name} />
      </div>
      <div className="product-info">
        <h3>{product.name}</h3>
        <p className="description">{product.description.substring(0, 60)}...</p>
        <div className="product-footer">
          <span className="price">${product.price.toFixed(2)}</span>
          <span className="rating">★ {product.rating.average}</span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
