
import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types';

interface WishlistProps {
  wishlist: Product[];
  addToCart: (p: Product) => void;
  toggleWishlist: (p: Product) => void;
}

const Wishlist: React.FC<WishlistProps> = ({ wishlist, addToCart, toggleWishlist }) => {
  return (
    <div className="max-w-7xl mx-auto px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Your Wishlist</h1>
          <p className="text-gray-500">Save items you love for later.</p>
        </div>
        <Link to="/" className="text-green-600 font-bold hover:underline">
          Continue Shopping
        </Link>
      </div>

      {wishlist.length === 0 ? (
        <div className="bg-white rounded-3xl p-20 text-center border border-gray-100 shadow-sm">
          <div className="w-20 h-20 bg-gray-50 text-gray-300 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="fas fa-heart text-3xl"></i>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Wishlist is empty</h2>
          <p className="text-gray-500 mb-8 max-w-sm mx-auto">
            Explore our shop and tap the heart icon to save products you want to buy later.
          </p>
          <Link to="/" className="inline-block py-4 px-10 bg-green-600 text-white rounded-2xl font-bold hover:bg-green-700 shadow-lg shadow-green-100 transition-all">
            Start Exploring
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {wishlist.map(product => (
            <div 
              key={product.id}
              className="bg-white rounded-3xl border border-gray-100 p-4 hover:shadow-xl hover:shadow-gray-200/40 transition-all group relative flex flex-col"
            >
              <div className="relative aspect-square mb-4 overflow-hidden rounded-2xl">
                <Link to={`/product/${product.id}`}>
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </Link>
                <div className="absolute top-3 right-3 flex flex-col gap-2">
                  <button 
                    onClick={() => toggleWishlist(product)}
                    className="w-10 h-10 bg-red-500 text-white shadow-lg rounded-full flex items-center justify-center transition-all"
                  >
                    <i className="fas fa-heart"></i>
                  </button>
                </div>
              </div>
              
              <div className="flex-grow">
                <p className="text-[10px] font-bold text-green-600 uppercase tracking-widest mb-1">{product.category}</p>
                <Link to={`/product/${product.id}`}>
                  <h3 className="font-bold text-gray-900 mb-1 group-hover:text-green-600 transition-colors line-clamp-1">{product.name}</h3>
                </Link>
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-gray-900">₹{product.price.toFixed(2)}</span>
                  <span className="text-[10px] text-gray-400">/{product.unit}</span>
                </div>
                <button 
                  onClick={() => addToCart(product)}
                  className="w-full py-2.5 bg-green-50 text-green-600 rounded-xl font-bold hover:bg-green-600 hover:text-white transition-all text-sm flex items-center justify-center gap-2"
                >
                  <i className="fas fa-cart-plus text-xs"></i>
                  Add to Basket
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
