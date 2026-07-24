
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Product } from '../types';
import { PRODUCTS } from '../constants';
import { getHealthyAlternatives } from '../services/geminiService';
import './ProductDetail.css';

interface ProductDetailProps {
  addToCart: (p: Product, quantity?: number) => void;
  wishlist: Product[];
  toggleWishlist: (p: Product) => void;
}

const ProductDetail: React.FC<ProductDetailProps> = ({ addToCart, wishlist, toggleWishlist }) => {
  const { id } = useParams<{ id: string }>();
  const product = PRODUCTS.find(p => p.id === id);
  const [alternatives, setAlternatives] = useState<string[]>([]);
  const [loadingAlts, setLoadingAlts] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setLoadingAlts(true);
      getHealthyAlternatives(product.name).then(alts => {
        setAlternatives(alts);
        setLoadingAlts(false);
      });
    }
  }, [product?.id]);

  if (!product) return <div>Product not found</div>;

  const handleIncrement = () => setQuantity(prev => (product && prev < product.stock) ? prev + 1 : prev);
  const handleDecrement = () => setQuantity(prev => Math.max(1, prev - 1));
  const isInWishlist = wishlist.some(p => p.id === product.id);
  const relatedProducts = useMemo(() => product ? PRODUCTS.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4) : [], [product]);
  const isRelatedInWishlist = (id: string) => wishlist.some(p => p.id === id);

  return (
    <div className="product-detail-container">
      <Link to="/" className="back-link">
        <i className="fas fa-arrow-left"></i>
        <span>Back to shopping</span>
      </Link>

      <div className="product-detail-card">
        {/* Image */}
        <div className="detail-image-wrapper">
          <img src={product.image} alt={product.name} className="detail-image" />
          <button
            onClick={() => toggleWishlist(product)}
            className={`detail-wishlist-btn ${isInWishlist ? 'active' : ''}`}
          >
            <i className={`${isInWishlist ? 'fas' : 'far'} fa-heart text-2xl`}></i>
          </button>
        </div>

        {/* Info */}
        <div className="detail-info">
          <div className="flex-grow">
            <p className="detail-category">{product.category}</p>
            <h1 className="detail-title">{product.name}</h1>
            <div className="detail-price-block">
              ₹{product.price.toFixed(2)}
              <span className="detail-unit">per {product.unit}</span>
            </div>

            <div className={`detail-stock ${product.stock <= 5 ? 'low-stock' : ''}`}>
              {product.stock > 0 ? (
                <span className="stock-label">Availability: <span className="stock-value">{product.stock} {product.unit} in stock</span></span>
              ) : (
                <span className="out-of-stock-label">Out of Stock</span>
              )}
            </div>

            <div className="detail-desc">
              <p>{product.description}</p>
              <ul className="feature-list">
                <li className="feature-item">
                  <i className="fas fa-check feature-icon"></i>
                  Freshness Guaranteed
                </li>
                <li className="feature-item">
                  <i className="fas fa-check feature-icon"></i>
                  Locally Sourced
                </li>
                <li className="feature-item">
                  <i className="fas fa-check feature-icon"></i>
                  100% Organic
                </li>
              </ul>
            </div>
          </div>

          <div className="action-row">
            {/* Quantity Selector */}
            <div className="qty-selector">
              <button
                onClick={handleDecrement}
                className="qty-btn"
                aria-label="Decrease quantity"
              >
                <i className="fas fa-minus"></i>
              </button>
              <span className="qty-display">
                {quantity}
              </span>
              <button
                onClick={handleIncrement}
                className="qty-btn"
                aria-label="Increase quantity"
              >
                <i className="fas fa-plus"></i>
              </button>
            </div>

            {/* Add to Basket Button */}
            <button
              onClick={() => addToCart(product, quantity)}
              className="add-basket-btn"
              disabled={product.stock === 0}
            >
              <i className="fas fa-cart-plus"></i>
              {product.stock === 0 ? 'Out of Stock' : `Add ${quantity > 1 ? `${quantity} items` : 'to Basket'}`}
            </button>
          </div>

          {/* AI Suggestions */}
          <div className="ai-section">
            <h3 className="ai-title">
              <i className="fas fa-magic text-green-600"></i>
              Gemini Smart Suggestions
            </h3>
            {loadingAlts ? (
              <div className="flex items-center gap-3 text-sm text-gray-400">
                <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
                Thinking of healthier alternatives...
              </div>
            ) : alternatives.length > 0 ? (
              <div className="ai-tags">
                {alternatives.map(alt => (
                  <span key={alt} className="ai-tag">
                    {alt}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">No specific alternatives found.</p>
            )}
          </div>
        </div>
      </div>

      {/* Related Products - reusing Home.css structure somewhat or inline specific layout */}
      {relatedProducts.length > 0 && (
        <div className="related-section">
          <h2 className="related-header">Related Products</h2>
          <div className="product-grid">
            {relatedProducts.map(rp => (
              <div key={rp.id} className="product-card">
                <div className="card-image-wrapper">
                  <Link to={`/product/${rp.id}`}>
                    <img src={rp.image} alt={rp.name} className="product-image" />
                  </Link>
                  <div className="card-actions">
                    <button
                      onClick={() => toggleWishlist(rp)}
                      className={`action-icon-btn wishlist ${isRelatedInWishlist(rp.id) ? 'active' : ''}`}
                    >
                      <i className={`${isRelatedInWishlist(rp.id) ? 'fas' : 'far'} fa-heart`}></i>
                    </button>
                  </div>
                </div>
                <div style={{ flexGrow: 1 }}>
                  <p className="product-category">{rp.category}</p>
                  <Link to={`/product/${rp.id}`}>
                    <h3 className="product-title">{rp.name}</h3>
                  </Link>
                </div>
                <div className="card-footer">
                  <div className="price-tag">
                    <span className="price-amount">₹{rp.price}</span>
                  </div>
                  <button
                    onClick={() => addToCart(rp)}
                    className="mobile-add-btn"
                    style={{ display: 'flex' }} /* reusing simple add btn style */
                  >
                    <i className="fas fa-plus text-xs"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
