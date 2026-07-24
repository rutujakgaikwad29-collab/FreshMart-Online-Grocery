
import React from 'react';
import { Link } from 'react-router-dom';
import { Product, Category } from '../types';

interface HomeProps {
  products: Product[];
  addToCart: (p: Product, quantity?: number) => void;
  wishlist: Product[];
  toggleWishlist: (p: Product) => void;
  selectedCategory: Category | 'All';
  setSelectedCategory: (c: Category | 'All') => void;
  categories: Category[];
}

import './Home.css';

const Home: React.FC<HomeProps> = ({
  products, addToCart, wishlist, toggleWishlist, selectedCategory, setSelectedCategory, categories
}) => {
  const isInWishlist = (id: string) => wishlist.some(p => p.id === id);

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section glass-panel">
        <img
          src="/images/fresh mart.png"
          alt="Fresh Mart banner"
          className="hero-image"
        />
              </section>

      {/* Category Filter */}
      <div className="category-scroll hide-scrollbar">
        <div className="category-list">
          <button
            onClick={() => setSelectedCategory('All')}
            className={`category-btn ${selectedCategory === 'All' ? 'active' : ''}`}
          >
            All Items
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`category-btn ${selectedCategory === cat ? 'active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <div className="product-grid">
        {products.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-search text-5xl mb-4"></i>
            <p className="text-xl">No products found matching your criteria.</p>
          </div>
        ) : (
          products.map(product => (
            <div
              key={product.id}
              className="product-card"
            >
              <div className="card-image-wrapper">
                <Link to={`/product/${product.id}`}>
                  <img src={product.image} alt={product.name} className="product-image" />
                </Link>

                <div className="card-actions">
                  <button
                    onClick={() => toggleWishlist(product)}
                    className={`action-icon-btn wishlist ${isInWishlist(product.id) ? 'active' : ''}`}
                  >
                    <i className={`${isInWishlist(product.id) ? 'fas' : 'far'} fa-heart`}></i>
                  </button>
                  <button
                    onClick={() => addToCart(product)}
                    className="action-icon-btn add-cart"
                  >
                    <i className="fas fa-plus"></i>
                  </button>
                </div>
              </div>

              <div style={{ flexGrow: 1 }}>
                <Link to={`/product/${product.id}`}>
                  <p className="product-category">{product.category}</p>
                  <h3 className="product-title">{product.name}</h3>
                </Link>
                <p className="product-desc">{product.description}</p>
              </div>

              <div className="card-footer">
                <div className="price-tag">
                  <span className="price-amount">₹{product.price.toFixed(2)}</span>
                  <span className="price-unit">/{product.unit}</span>
                </div>
                <div className={`stock-info ${product.stock <= 5 ? 'low-stock' : ''}`}>
                  {product.stock > 0 ? (
                    <span className="stock-count">Stock: {product.stock} {product.unit}</span>
                  ) : (
                    <span className="out-of-stock">Out of Stock</span>
                  )}
                </div>
                <button
                  onClick={() => addToCart(product)}
                  className="mobile-add-btn"
                  disabled={product.stock === 0}
                >
                  <i className="fas fa-plus text-xs"></i>
                </button>
              </div>

            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Home;
