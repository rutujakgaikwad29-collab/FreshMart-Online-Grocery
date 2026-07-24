
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CartItem, User } from '../types';
import { initializeRazorpay, loadRazorpayScript } from '../src/razorpay';
import { addToFirestore } from '../src/firebaseServices';
import './Checkout.css';

interface CheckoutProps {
  cart: CartItem[];
  user: User | null;
  clearCart: () => void;
  onOpenAuth: () => void;
}

const Checkout: React.FC<CheckoutProps> = ({ cart, user, clearCart, onOpenAuth }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [shippingAddress, setShippingAddress] = useState({
    name: user?.name || '',
    phone: '',
    address1: '',
    address2: '',
    city: '',
    pincode: ''
  });
  const [deliveryTimeline, setDeliveryTimeline] = useState('ASAP (30-60 mins)');

  const timelines = [
    'ASAP (30-60 mins)',
    'Within 2 Hours',
    'Evening (6 PM - 9 PM)',
    'Tomorrow Morning',
    'Tomorrow Evening'
  ];

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = subtotal > 500 ? 0 : 40;
  const tax = subtotal * 0.05; // 5% GST estimate
  const total = subtotal + shipping + tax;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setShippingAddress(prev => ({ ...prev, [name]: value }));
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    if (!user) {
      alert('Please log in to place an order.');
      setIsProcessing(false);
      return;
    }

    const phoneDigits = shippingAddress.phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      alert('Phone number must contain 10 digits.');
      setIsProcessing(false);
      return;
    }

    try {
      if (paymentMethod === 'razorpay') {
        // Process Razorpay payment
        const razorpayLoaded = await loadRazorpayScript();
        if (!razorpayLoaded) {
          alert('Failed to load payment gateway. Please try again.');
          setIsProcessing(false);
          return;
        }

        const orderId = `order_${Date.now()}_${user.id}`;
        
        const paymentResponse = await initializeRazorpay(
          total,
          orderId,
          {
            name: shippingAddress.name || user.name,
            email: user.email,
            phone: shippingAddress.phone
          }
        );

        if (!paymentResponse) {
          alert('Payment was cancelled. Please try again to complete your order.');
          setIsProcessing(false);
          return;
        }

        // Payment successful - save order
        await saveOrder(paymentResponse);
      } else {
        // COD - save order directly
        await saveOrder(null);
      }
      
    } catch (error: any) {
      console.error('Order error:', error);
      let errorMessage = 'Failed to place order. Please try again.';
      
      if (error.message) {
        if (error.message.includes('Failed to load Razorpay SDK')) {
          errorMessage = 'Payment gateway failed to load. Please refresh the page and try again.';
        } else if (error.message.includes('Payment failed')) {
          errorMessage = 'Payment was declined. Please check your card details and try again.';
        } else {
          errorMessage = error.message;
        }
      }
      
      alert(errorMessage);
      setIsProcessing(false);
    }
  };

  const saveOrder = async (paymentResponse: any) => {
    try {
      const orderId = `order_${Date.now()}_${user.id}`;
      
      const orderData = {
        orderId: orderId,
        userId: user.id,
        userEmail: user.email,
        userName: user.name,
        items: cart.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          unit: item.unit
        })),
        total: total,
        subtotal: subtotal,
        tax: tax,
        delivery: shipping,
        status: paymentResponse ? 'paid' : 'pending',
        paymentMethod: paymentMethod,
        paymentId: paymentResponse?.razorpay_payment_id || null,
        paymentStatus: paymentResponse ? 'completed' : 'pending',
        date: new Date().toISOString(),
        orderTime: new Date().toLocaleTimeString('en-IN', { 
          hour: '2-digit', 
          minute: '2-digit', 
          hour12: true 
        }),
        deliveryTimeline: deliveryTimeline,
        orderQueueStatus: 'waiting',
        shippingAddress: {
          name: shippingAddress.name,
          phone: shippingAddress.phone,
          address1: shippingAddress.address1,
          address2: shippingAddress.address2,
          city: shippingAddress.city,
          pincode: shippingAddress.pincode
        }
      };

      // Save to Firebase
      const orderDocId = await addToFirestore('orders', orderData);
      
      if (!orderDocId) {
        throw new Error('Failed to save order');
      }

      console.log('Order saved successfully:', orderId);
      setIsProcessing(false);
      setIsSuccess(true);
      clearCart();
      
      // Show success message
      alert(`Order placed successfully! Order ID: ${orderId}`);
      
    } catch (err) {
      console.error('Error saving order:', err);
      alert('Failed to place order. Please try again.');
      setIsProcessing(false);
    }
  };

  const getButtonText = () => {
    if (isProcessing) return 'Processing...';
    if (paymentMethod === 'cod') return `Place Order - ₹${total.toFixed(2)}`;
    return `Pay ₹${total.toFixed(2)}`;
  };


  if (cart.length === 0 && !isSuccess) {
    return (
      <div className="state-container">
        <div className="state-card">
          <i className="fas fa-shopping-basket state-icon"></i>
          <h2 className="state-title">Your cart is empty</h2>
          <p className="state-desc">Add some fresh items before checking out.</p>
          <Link to="/" className="btn-state-action">Go Shopping</Link>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="state-container">
        <div className="state-card">
          <div className="state-icon" style={{ color: 'var(--color-primary)' }}>
            <i className="fas fa-check-circle"></i>
          </div>
          <h2 className="state-title">Order Placed Successfully!</h2>
          <p className="state-desc">Thank you for shopping with FreshMart. Your order will be delivered soon.</p>
          <Link to="/orders" className="btn-state-action">View My Orders</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <div className="checkout-grid">
        {/* Left Column: Forms */}
        <div className="checkout-form-col">

          {/* Auth Check */}
          {!user && (
            <div className="auth-prompt">
              <div className="auth-icon-wrapper">
                <i className="fas fa-user"></i>
              </div>
              <div className="auth-text-block">
                <h3 className="auth-title">Have an account?</h3>
                <p className="auth-desc">
                  <button onClick={onOpenAuth} className="login-link">Log in</button> to save your order history and address details.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handlePlaceOrder}>
            {/* Step 1: Shipping */}
            <div className={`step-card ${step === 1 ? 'active' : ''}`}>
              <div className="step-header">
                <h3 className="step-title">
                  {step > 1 ? (
                    <div className="step-check"><i className="fas fa-check"></i></div>
                  ) : (
                    <div className="step-number">1</div>
                  )}
                  Shipping Address
                </h3>
                {step > 1 && (
                  <button type="button" onClick={() => setStep(1)} className="edit-btn">Edit</button>
                )}
              </div>

              {step === 1 && (
                <div className="form-grid animate-fade-in">
                  <div className="input-group">
                    <label className="input-label">Full Name</label>
                    <input
                      required
                      type="text"
                      name="name"
                      value={shippingAddress.name}
                      onChange={handleInputChange}
                      className="form-input"
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Phone Number</label>
                    <input
                      required
                      type="tel"
                      name="phone"
                      value={shippingAddress.phone}
                      onChange={handleInputChange}
                      className="form-input"
                      placeholder="9876543210"
                      pattern="\d{10}"
                      maxLength={10}
                    />
                  </div>
                  <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                    <label className="input-label">Address Line 1</label>
                    <input
                      required
                      type="text"
                      name="address1"
                      value={shippingAddress.address1}
                      onChange={handleInputChange}
                      className="form-input"
                      placeholder="Flat No, Building Name"
                    />
                  </div>
                  <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                    <label className="input-label">Address Line 2</label>
                    <input
                      type="text"
                      name="address2"
                      value={shippingAddress.address2}
                      onChange={handleInputChange}
                      className="form-input"
                      placeholder="Street, Area, Landmark"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">City</label>
                    <input
                      required
                      type="text"
                      name="city"
                      value={shippingAddress.city}
                      onChange={handleInputChange}
                      className="form-input"
                      placeholder="Mumbai"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Pincode</label>
                    <input
                      required
                      type="text"
                      name="pincode"
                      value={shippingAddress.pincode}
                      onChange={handleInputChange}
                      className="form-input"
                      placeholder="400001"
                    />
                  </div>

                  <div className="form-actions" style={{ gridColumn: '1 / -1' }}>
                    <button
                      type="button"
                      onClick={(e) => {
                        const form = e.currentTarget.closest('form');
                        if (form && form.checkValidity()) {
                          setStep(2);
                        } else {
                          form?.reportValidity();
                        }
                      }}
                      className="btn-continue"
                    >
                      Continue to Timeline
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Step 2: Delivery Timeline */}
            <div className={`step-card ${step === 2 ? 'active' : ''}`} style={{ marginTop: '1rem' }}>
              <div className="step-header">
                <h3 className="step-title">
                  {step > 2 ? (
                    <div className="step-check"><i className="fas fa-check"></i></div>
                  ) : (
                    <div className={`step-number ${step === 2 ? 'bg-primary' : ''}`}>2</div>
                  )}
                  Delivery Timeline
                </h3>
                {step > 2 && (
                  <button type="button" onClick={() => setStep(2)} className="edit-btn">Edit</button>
                )}
              </div>

              {step === 2 && (
                <div className="animate-fade-in">
                  <p className="text-sm text-gray-600 mb-4">When would you like to receive your order?</p>
                  <div className="timeline-grid">
                    {timelines.map(t => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setDeliveryTimeline(t)}
                        className={`timeline-btn ${deliveryTimeline === t ? 'active' : ''}`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <div className="form-actions mt-6">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="btn-continue"
                    >
                      Continue to Payment
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Step 3: Payment */}
            <div className={`step-card ${step === 3 ? 'active' : ''}`} style={{ marginTop: '1rem' }}>
              <div className="step-header">
                <h3 className="step-title">
                  <div className={`step-number ${step === 3 ? 'bg-primary text-white' : ''}`} style={step === 3 ? { background: 'var(--color-primary)', color: 'white' } : {}}>3</div>
                  Payment Method
                </h3>
              </div>

              {step === 3 && (
                <div className="animate-fade-in">
                  <div className="payment-grid">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('razorpay')}
                      className={`payment-btn ${paymentMethod === 'razorpay' ? 'active' : ''}`}
                    >
                      <i className="fas fa-credit-card payment-icon"></i>
                      <span className="payment-label">Card/UPI/Paytm</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cod')}
                      className={`payment-btn ${paymentMethod === 'cod' ? 'active' : ''}`}
                    >
                      <i className="fas fa-money-bill-wave payment-icon"></i>
                      <span className="payment-label">Cash on Delivery</span>
                    </button>
                  </div>

                  <div className="payment-details">
                    {paymentMethod === 'razorpay' && (
                      <div className="animate-fade-in">
                        <div className="secure-badge">
                          <i className="fas fa-shield-alt text-green-600 text-xl"></i>
                          <div>
                            <p className="font-bold text-gray-900 text-sm">Secure Payment by Razorpay</p>
                            <p className="text-xs text-green-700">Pay safely with credit/debit cards, UPI, and more.</p>
                          </div>
                        </div>
                        <div className="text-center py-4">
                          <img src="https://razorpay.com/assets/razorpay-glyph.svg" alt="Razorpay" className="h-8 mx-auto mb-2" />
                          <p className="text-sm text-gray-600">You'll be redirected to Razorpay's secure payment page</p>
                          <p className="text-xs text-gray-400 mt-1">Test cards: 4242 4242 4242 4242 (any expiry, any CVV)</p>
                        </div>
                      </div>
                    )}

                    {paymentMethod === 'cod' && (
                      <div className="animate-fade-in cod-alert">
                        <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center shrink-0 text-yellow-600">
                          <i className="fas fa-hand-holding-usd"></i>
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">Cash on Delivery</p>
                          <p className="text-sm text-gray-600">Pay when you receive your order. No additional charges.</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="btn-continue"
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Processing...
                      </>
                    ) : (
                      getButtonText()
                    )}
                  </button>
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Right: Summary */}
        <div className="lg:w-96 shrink-0">
          <div className="summary-card">
            <div className="summary-header">
              <h3 className="summary-title">Order Summary</h3>
            </div>
            <div className="summary-items hide-scrollbar">
              {cart.map(item => (
                <div key={item.id} className="summary-item">
                  <div className="summary-img-wrapper">
                    <img src={item.image} alt={item.name} className="summary-img" />
                  </div>
                  <div className="summary-info">
                    <div className="summary-row">
                      <p className="summary-name">{item.name}</p>
                      <p className="summary-price">₹{(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                    <p className="summary-qty">Qty: {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="summary-footer">
              <div className="cost-row">
                <span className="cost-label">Items Subtotal</span>
                <span className="cost-value">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="cost-row">
                <span className="cost-label">Shipping</span>
                <span className={`cost-value ${shipping === 0 ? 'free' : ''}`}>{shipping === 0 ? 'FREE' : `₹${shipping.toFixed(2)}`}</span>
              </div>
              <div className="cost-row">
                <span className="cost-label">Tax (GST)</span>
                <span className="cost-value">₹{tax.toFixed(2)}</span>
              </div>
              <div className="divider"></div>
              <div className="total-row">
                <span className="total-label">Total</span>
                <span className="total-value">₹{total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
