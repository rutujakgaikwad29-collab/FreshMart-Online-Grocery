import React, { useEffect, useState } from 'react';
import { getFromFirestore, updateInFirestore } from '../src/firebaseServices';
import { Order, User } from '../types';
import { Link } from 'react-router-dom';
import './MyOrders.css';

interface MyOrdersProps {
    user: User | null;
}

const MyOrders: React.FC<MyOrdersProps> = ({ user }) => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [cancelModal, setCancelModal] = useState<{ visible: boolean; orderId: string | null; itemId: string | null }>({ visible: false, orderId: null, itemId: null });
    const [cancelReason, setCancelReason] = useState('');

    useEffect(() => {
        if (user) {
            fetchOrders();
        }
    }, [user]);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const ordersData = await getFromFirestore('orders');
            
            // Filter orders for current user
            const userOrders = ordersData.filter(order => order.userId === user?.id);
            
            // Sort by date (newest first)
            userOrders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            
            setOrders(userOrders);
        } catch (err) {
            console.error('Error fetching orders:', err);
        } finally {
            setLoading(false);
        }
    };

    const openCancelModal = (orderId: string, itemId: string | null = null) => {
        setCancelModal({ visible: true, orderId, itemId });
        setCancelReason('');
    };

    const handleConfirmCancel = async () => {
        const { orderId, itemId } = cancelModal;
        if (!orderId || !cancelReason.trim()) return;

        setLoading(true);
        try {
            const orderIndex = orders.findIndex(o => o.id === orderId || o.orderId === orderId);
            if (orderIndex === -1) return;

            const order = { ...orders[orderIndex] };
            const docId = order.id; 
            if (!docId) {
                alert("Error: Order ID not found");
                return;
            }

            const newRequest = {
                type: (itemId ? 'partial' : 'full') as 'partial' | 'full',
                target: itemId || undefined,
                itemName: itemId ? order.items.find(i => i.id === itemId)?.name : undefined,
                reason: cancelReason,
                timestamp: new Date().toISOString()
            };

            const updatedRequests = [...(order.cancellationRequests || []), newRequest];
            let updatePayload: any = { cancellationRequests: updatedRequests };

            if (itemId) {
                // Partial cancellation
                const remainingItems = order.items.filter(i => i.id !== itemId);
                
                if (remainingItems.length === 0) {
                    // if all items removed, it's essentially a full cancel
                    updatePayload.orderQueueStatus = 'cancelled';
                    updatePayload.status = 'cancelled';
                } else {
                    // recalculate totals
                    const newSubtotal = remainingItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                    const newTax = newSubtotal * 0.05; // assuming 5% tax based on common logic
                    const newTotal = newSubtotal + newTax + order.delivery;
                    
                    updatePayload.items = remainingItems;
                    updatePayload.subtotal = newSubtotal;
                    updatePayload.tax = newTax;
                    updatePayload.total = newTotal;
                }
            } else {
                // Full cancellation
                updatePayload.orderQueueStatus = 'cancelled';
                updatePayload.status = 'cancelled';
            }

            await updateInFirestore('orders', docId, updatePayload);
            
            // Refresh local state
            setOrders(prev => {
                const newOrders = [...prev];
                newOrders[orderIndex] = { ...newOrders[orderIndex], ...updatePayload };
                return newOrders;
            });
            
        } catch (err) {
            console.error('Error cancelling order:', err);
            alert('Failed to process cancellation.');
        } finally {
            setLoading(false);
            setCancelModal({ visible: false, orderId: null, itemId: null });
        }
    };

    const renderTimeline = (order: Order) => {
        const s = order.orderQueueStatus || order.status || 'waiting';
        const steps = ['waiting', 'received', 'shipped', 'done'];
        
        if (s === 'cancelled') {
            return (
                <div className="tracking-timeline cancelled">
                    <div className="timeline-message">
                        <i className="fas fa-times-circle"></i> This order has been cancelled.
                    </div>
                </div>
            );
        }
        
        const currentIndex = steps.indexOf(s);
        
        return (
            <div className="tracking-timeline">
                {steps.map((step, idx) => (
                    <div key={step} className={`timeline-step ${idx <= currentIndex ? 'active' : ''}`}>
                        <div className="step-circle"><i className="fas fa-check"></i></div>
                        <div className="step-label">{step.charAt(0).toUpperCase() + step.slice(1)}</div>
                        {idx < steps.length - 1 && <div className="step-line"></div>}
                    </div>
                ))}
            </div>
        );
    };

    if (!user) {
        return (
            <div className="auth-message-container">
                <p>Please log in to view your orders.</p>
                <Link to="/" className="go-home-link">Go Home</Link>
            </div>
        );
    }

    if (loading && orders.length === 0) {
        return <div className="loading-container">Loading orders...</div>;
    }

    return (
        <div className="my-orders-container">
            <h1 className="orders-page-title">My Orders</h1>

            {orders.length === 0 ? (
                <div className="empty-orders-card">
                    <i className="fas fa-box-open empty-order-icon"></i>
                    <p className="empty-order-text">You haven't placed any orders yet.</p>
                    <Link to="/" className="btn-start-shopping">
                        Start Shopping
                    </Link>
                </div>
            ) : (
                <div className="orders-list">
                    {orders.map((order) => {
                        const isCancellable = (order.orderQueueStatus === 'waiting' || order.orderQueueStatus === 'received' || !order.orderQueueStatus) && order.status !== 'cancelled';
                        const orderIdToUse = order.id || order.orderId || '';

                        return (
                            <div key={orderIdToUse} className="order-card">
                                <div className="order-header">
                                    <div className="order-id-group">
                                        <div className="order-id-row">
                                            <span className="order-id">Order #{order.orderId || (order.id?.toString().slice(0, 8) || 'Unknown')}</span>
                                            <span className={`order-status ${order.status}`}>
                                                {order.orderQueueStatus || order.status}
                                            </span>
                                        </div>
                                        <p className="order-date">Placed on {new Date(order.date).toLocaleDateString()} at {order.orderTime}</p>
                                        {order.paymentMethod && (
                                            <p className="payment-method">Payment: {order.paymentMethod.toUpperCase()}</p>
                                        )}
                                    </div>
                                    <div className="order-total-group">
                                        <p className="order-total-label">Total Amount</p>
                                        <p className="order-total-amount">₹{order.total.toFixed(2)}</p>
                                        {isCancellable && (
                                            <button 
                                                className="btn-cancel-order"
                                                onClick={() => openCancelModal(orderIdToUse)}
                                            >
                                                Cancel Entire Order
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {renderTimeline(order)}

                                <div className="order-items">
                                    {order.items.map((item, idx) => (
                                        <div key={idx} className="order-item">
                                            <div className="item-img-wrapper">
                                                <img src={item.image} alt={item.name} className="item-img" />
                                            </div>
                                            <div className="item-details">
                                                <p className="item-name">{item.name}</p>
                                                <p className="item-meta">Qty: {item.quantity} × ₹{item.price}</p>
                                            </div>
                                            <div className="item-actions">
                                                <div className="item-total">
                                                    ₹{(item.price * item.quantity).toFixed(2)}
                                                </div>
                                                {isCancellable && order.items.length > 1 && (
                                                    <button 
                                                        className="btn-remove-item"
                                                        onClick={() => openCancelModal(orderIdToUse, item.id)}
                                                    >
                                                        Remove Item
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {order.cancellationRequests && order.cancellationRequests.length > 0 && (
                                    <div className="cancellation-history">
                                        <p className="history-title"><i className="fas fa-info-circle"></i> Cancellation History:</p>
                                        <ul>
                                            {order.cancellationRequests.map((req, idx) => (
                                                <li key={idx}>
                                                    <strong>{req.type === 'full' ? 'Order Cancelled' : `Item Removed (${req.itemName})`}</strong>: {req.reason}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Cancel Reason Modal */}
            {cancelModal.visible && (
                <div className="modal-overlay">
                    <div className="modal-content animate-fade-in">
                        <h3>{cancelModal.itemId ? 'Remove Item from Order' : 'Cancel Entire Order'}</h3>
                        <p className="modal-desc">
                            Please let us know why you are {cancelModal.itemId ? 'removing this item' : 'cancelling this order'}. This helps us improve our service.
                        </p>
                        <textarea 
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            placeholder="Type your reason here..."
                            className="reason-input"
                            rows={4}
                        ></textarea>
                        <div className="modal-actions">
                            <button className="btn-secondary" onClick={() => setCancelModal({ visible: false, orderId: null, itemId: null })}>
                                Keep {cancelModal.itemId ? 'Item' : 'Order'}
                            </button>
                            <button 
                                className="btn-danger" 
                                onClick={handleConfirmCancel}
                                disabled={!cancelReason.trim() || loading}
                            >
                                {loading ? 'Processing...' : `Confirm ${cancelModal.itemId ? 'Removal' : 'Cancellation'}`}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyOrders;
