
import React, { useState, useEffect } from 'react';
import { Order, Product } from '../types';
import { getFromFirestore, updateInFirestore } from '../src/firebaseServices';
import { PRODUCTS } from '../constants';
import './AdminDashboard.css';

const AdminDashboard: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'orders' | 'inventory'>('orders');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const fetchedOrders = await getFromFirestore('orders');
      // Sort by date (desc)
      const sortedOrders = (fetchedOrders as Order[]).sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      setOrders(sortedOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: any) => {
    try {
      const order = orders.find(o => o.id === orderId);
      if (!order || !order.id) return;

      await updateInFirestore('orders', order.id, { orderQueueStatus: newStatus });
      
      setOrders(prev => prev.map(o => 
        o.id === orderId ? { ...o, orderQueueStatus: newStatus } : o
      ));
      
      alert(`Order status updated to ${newStatus}`);
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    }
  };

  const updateStock = (productId: string, newStock: number) => {
    setProducts(prev => prev.map(p => 
      p.id === productId ? { ...p, stock: newStock } : p
    ));
    // In a real app, this would be a Firestore update
    alert('Stock level updated locally for this session.');
  };

  const stats = {
    totalOrders: orders.length,
    waitingOrders: orders.filter(o => o.orderQueueStatus === 'waiting').length,
    completedToday: orders.filter(o => o.orderQueueStatus === 'done').length,
    lowStockItems: products.filter(p => p.stock < 10).length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="admin-container animate-fade-in">
      <header className="admin-header">
        <h1 className="admin-title">
          <i className="fas fa-user-shield"></i>
          FreshMart Admin Panel
        </h1>
        <button onClick={fetchOrders} className="btn-state-action" style={{ padding: '0.5rem 1rem' }}>
          <i className="fas fa-sync-alt mr-2"></i> Refresh Data
        </button>
      </header>

      {/* Stats Overview */}
      <div className="admin-stats">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dbeafe', color: '#1e40af' }}>
            <i className="fas fa-shopping-cart"></i>
          </div>
          <div className="stat-info">
            <h3>Total Orders</h3>
            <p>{stats.totalOrders}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7', color: '#92400e' }}>
            <i className="fas fa-clock"></i>
          </div>
          <div className="stat-info">
            <h3>Waiting Queue</h3>
            <p>{stats.waitingOrders}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dcfce7', color: '#166534' }}>
            <i className="fas fa-check-circle"></i>
          </div>
          <div className="stat-info">
            <h3>Completed</h3>
            <p>{stats.completedToday}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fee2e2', color: '#991b1b' }}>
            <i className="fas fa-exclamation-triangle"></i>
          </div>
          <div className="stat-info">
            <h3>Low Stock</h3>
            <p>{stats.lowStockItems}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        <button 
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          Orders Queue
        </button>
        <button 
          className={`tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
          onClick={() => setActiveTab('inventory')}
        >
          Inventory Management
        </button>
      </div>

      <div className="admin-content">
        {activeTab === 'orders' ? (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order Info</th>
                  <th>Customer</th>
                  <th>Timeline</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id}>
                    <td>
                      <div className="font-bold">ID: {order.orderId?.slice(-6) || order.id?.slice(-6)}</div>
                      <div className="text-xs text-gray-500">{order.orderTime}</div>
                      {order.cancellationRequests && order.cancellationRequests.length > 0 && (
                        <div className="mt-1">
                          <span className="text-xs font-bold text-red-600 bg-red-100 px-1 py-0.5 rounded flex items-center gap-1 w-max">
                            <i className="fas fa-exclamation-circle"></i> Cancellations
                          </span>
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="font-semibold">{order.userName}</div>
                      <div className="text-xs text-gray-500">{order.userEmail}</div>
                    </td>
                    <td>
                      <div className="status-badge" style={{ background: '#f1f5f9', color: '#475569', fontSize: '0.7rem' }}>
                        {order.deliveryTimeline}
                      </div>
                    </td>
                    <td>
                      <div className="order-items-list">
                        {order.items.map(item => (
                          <div key={item.id}>{item.quantity}x {item.name}</div>
                        ))}
                      </div>
                      {order.cancellationRequests && order.cancellationRequests.length > 0 && (
                        <div className="mt-2 pt-1 border-t border-dashed border-gray-300 text-xs" style={{ color: '#991b1b' }}>
                          <strong className="block mb-1">Cancellation History:</strong>
                          <ul className="list-disc pl-3" style={{ margin: 0 }}>
                            {order.cancellationRequests.map((req, idx) => (
                              <li key={idx}>
                                <b>{req.type === 'full' ? 'Full Order' : req.itemName}</b>: {req.reason}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </td>
                    <td className="font-bold text-primary">₹{order.total.toFixed(2)}</td>
                    <td>
                      <span className={`status-badge status-${order.orderQueueStatus}`}>
                        {order.orderQueueStatus || 'waiting'}
                      </span>
                    </td>
                    <td>
                      <select 
                        className="status-select"
                        value={order.orderQueueStatus || 'waiting'}
                        onChange={(e) => handleStatusChange(order.id!, e.target.value)}
                      >
                        <option value="waiting">Waiting</option>
                        <option value="received">Received</option>
                        <option value="shipped">Shipped</option>
                        <option value="done">Done</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && (
              <div className="p-10 text-center text-gray-500">No orders found.</div>
            )}
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Current Stock</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Restock</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <img src={product.image} alt="" className="w-10 h-10 rounded-lg object-cover" />
                        <span className="font-semibold">{product.name}</span>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <input 
                          type="number" 
                          className="stock-input"
                          defaultValue={product.stock}
                          onBlur={(e) => updateStock(product.id, parseInt(e.target.value))}
                        />
                        <span className="text-xs text-gray-500">{product.unit}</span>
                      </div>
                    </td>
                    <td>₹{product.price}</td>
                    <td>
                      {product.stock <= 0 ? (
                        <span className="status-badge status-cancelled">Out of Stock</span>
                      ) : product.stock < 10 ? (
                        <span className="low-stock-alert">
                          <i className="fas fa-exclamation-circle"></i> Low Stock
                        </span>
                      ) : (
                        <span className="status-badge status-done">Available</span>
                      )}
                    </td>
                    <td>
                      <button 
                        onClick={() => updateStock(product.id, product.stock + 50)}
                        className="btn-update-stock"
                      >
                        +50 {product.unit}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
