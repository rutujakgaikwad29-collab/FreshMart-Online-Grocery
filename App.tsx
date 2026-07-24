
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { HashRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { Product, CartItem, User, Category } from './types';
import { PRODUCTS, CATEGORIES } from './constants';
import { app } from './src/firebase';
import { logoutUser, auth, testFirebaseConnection, testPasswordReset, resetPassword, checkFirebaseAuthConfig } from './src/firebaseServices';
import Navbar from './components/Navbar';
import CartSidebar from './components/CartSidebar';
import AuthModal from './components/AuthModal';
import ProfileModal from './components/ProfileModal';
import Home from './views/Home';
import Checkout from './views/Checkout';
import ProductDetail from './views/ProductDetail';
import Wishlist from './views/Wishlist';
import MyOrders from './views/MyOrders';
import CustomerSupport from './views/CustomerSupport';
import AdminDashboard from './views/AdminDashboard';
import './App.css';

const App: React.FC = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [authChecked, setAuthChecked] = useState(false);

  // Firebase Auth State Management
  useEffect(() => {
    // Test Firebase connection
    testFirebaseConnection();
    
    // Test password reset functionality
    testPasswordReset();
    
    // Add test function to window for debugging
    (window as any).testPasswordReset = async (email: string) => {
      try {
        console.log('Testing password reset with email:', email);
        await resetPassword(email);
        console.log('Password reset test successful');
        return 'Password reset email sent successfully!';
      } catch (error: any) {
        console.error('Password reset test failed:', error);
        return 'Error: ' + error.message;
      }
    };
    
    const savedCart = localStorage.getItem('cart');
    if (savedCart) setCart(JSON.parse(savedCart));
    const savedWishlist = localStorage.getItem('wishlist');
    if (savedWishlist) setWishlist(JSON.parse(savedWishlist));

    const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
      if (firebaseUser) {
        setUser({
          id: firebaseUser.uid,
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
          email: firebaseUser.email || '',
          isAdmin: firebaseUser.email?.toLowerCase().trim() === 'admin@freshmart.com'
        });
      } else {
        setUser(null);
      }
      setAuthChecked(true); // Auth state has been checked
    });

    return () => unsubscribe();
  }, []);

  // Show login modal if user is not authenticated
  useEffect(() => {
    // Only show modal if auth has been checked and user is not logged in
    if (authChecked && !user) {
      setIsAuthModalOpen(true);
    }
  }, [authChecked, user]);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const addToCart = useCallback((product: Product, quantity: number = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      const currentQty = existing ? existing.quantity : 0;
      
      if (currentQty + quantity > product.stock) {
        alert(`Sorry, only ${product.stock} ${product.unit} available in stock.`);
        return prev;
      }

      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item);
      }
      return [...prev, { ...product, quantity }];
    });
    setIsCartOpen(true);
  }, []);

  const toggleWishlist = useCallback((product: Product) => {
    setWishlist(prev => {
      const exists = prev.some(item => item.id === product.id);
      if (exists) {
        return prev.filter(item => item.id !== product.id);
      }
      return [...prev, product];
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const product = PRODUCTS.find(p => p.id === productId);
    if (product && quantity > product.stock) {
      alert(`Sorry, only ${product.stock} ${product.unit} available in stock.`);
      return;
    }

    setCart(prev => prev.map(item => item.id === productId ? { ...item, quantity } : item));
  }, [removeFromCart]);

  const clearCart = useCallback(() => setCart([]), []);

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);



  return (
    <HashRouter>
      <div className="app-container">
        <Navbar
          user={user}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          onLogout={async () => { 
            try {
              setIsAuthModalOpen(false); // Close modal before logout
              await logoutUser();
            } catch (error) {
              console.error('Logout error:', error);
            }
          }}
          onEditProfile={() => setIsProfileModalOpen(true)}
          onOpenCart={() => setIsCartOpen(true)}
          cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
          wishlistCount={wishlist.length}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        <main className="main-content">
          <Routes>
            <Route path="/" element={
              <Home
                products={filteredProducts}
                addToCart={addToCart}
                wishlist={wishlist}
                toggleWishlist={toggleWishlist}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                categories={CATEGORIES}
              />
            } />
            <Route path="/checkout" element={
              <Checkout
                cart={cart}
                user={user}
                clearCart={clearCart}
                onOpenAuth={() => setIsAuthModalOpen(true)}
              />
            } />
            <Route path="/product/:id" element={
              <ProductDetail
                addToCart={addToCart}
                wishlist={wishlist}
                toggleWishlist={toggleWishlist}
              />
            } />
            <Route path="/wishlist" element={
              <Wishlist
                wishlist={wishlist}
                addToCart={addToCart}
                toggleWishlist={toggleWishlist}
              />
            } />
            <Route path="/orders" element={<MyOrders user={user} />} />
            <Route path="/support" element={<CustomerSupport />} />
            <Route path="/admin" element={user?.isAdmin ? <AdminDashboard /> : <div className="p-20 text-center">Unauthorized Access</div>} />
          </Routes>
        </main>

        <footer className="footer">
          <div className="footer-content">
            <p>&copy; 2026 Fresh Grocery. All rights reserved.</p>
            <div className="footer-links">
              <a href="#" className="footer-link">Privacy Policy</a>
              <a href="#" className="footer-link">Terms of Service</a>
              <Link to="/support" className="footer-link">Customer Support</Link>
            </div>
          </div>
        </footer>

        <CartSidebar
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          cart={cart}
          user={user}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          updateQuantity={updateQuantity}
          removeFromCart={removeFromCart}
        />

        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onLogin={(userData) => { setUser(userData); }}
        />

        {user && (
          <ProfileModal
            isOpen={isProfileModalOpen}
            onClose={() => setIsProfileModalOpen(false)}
            user={user}
            onUpdateUser={(updatedUser) => {
              setUser(updatedUser);
            }}
          />
        )}
      </div>
    </HashRouter>
  );
};

export default App;
