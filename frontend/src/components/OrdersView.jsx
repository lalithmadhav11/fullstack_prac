import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, X, ShoppingCart, Loader, Eye, ChevronDown } from 'lucide-react';

export default function OrdersView({ addToast }) {
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Checkout Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [orderProducts, setOrderProducts] = useState([{ productId: '', quantity: 1, price: 0 }]);
  const [orderStatus, setOrderStatus] = useState('pending');
  const [submitting, setSubmitting] = useState(false);

  // Status Edit Modal State
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [editingStatus, setEditingStatus] = useState('pending');

  // Fetch all necessary data
  const fetchData = async () => {
    try {
      setLoading(true);
      const [ordersRes, usersRes, productsRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/users'),
        fetch('/api/products')
      ]);

      const ordersData = await ordersRes.json();
      const usersData = await usersRes.json();
      const productsData = await productsRes.json();

      if (ordersRes.ok) setOrders(ordersData);
      if (usersRes.ok) setUsers(usersData);
      if (productsRes.ok) setProducts(productsData);

    } catch (err) {
      addToast('Error fetching data from API', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter orders based on user name
  const filteredOrders = orders.filter(order => {
    const customerName = order.userId?.name || 'Unknown User';
    return customerName.toLowerCase().includes(search.toLowerCase());
  });

  // Calculate live total amount
  const calculateTotal = () => {
    return orderProducts.reduce((acc, op) => acc + (op.price * op.quantity), 0);
  };

  // Open Checkout Modal
  const handleCreateOpen = () => {
    if (users.length === 0) {
      addToast('Please create at least one user before placing an order', 'error');
      return;
    }
    if (products.length === 0) {
      addToast('Please create at least one product before placing an order', 'error');
      return;
    }

    setSelectedUserId(users[0]?._id || '');
    setOrderProducts([{ productId: products[0]?._id || '', quantity: 1, price: products[0]?.price || 0 }]);
    setOrderStatus('pending');
    setModalOpen(true);
  };

  // Handle product selection in checkout row
  const handleProductChange = (index, prodId) => {
    const matchedProduct = products.find(p => p._id === prodId);
    const updated = [...orderProducts];
    updated[index] = {
      productId: prodId,
      quantity: updated[index].quantity,
      price: matchedProduct ? matchedProduct.price : 0
    };
    setOrderProducts(updated);
  };

  // Handle quantity selection in checkout row
  const handleQuantityChange = (index, qty) => {
    const updated = [...orderProducts];
    updated[index].quantity = Math.max(1, parseInt(qty) || 1);
    setOrderProducts(updated);
  };

  // Add a product row
  const addProductRow = () => {
    if (products.length === 0) return;
    setOrderProducts([
      ...orderProducts,
      { productId: products[0]._id, quantity: 1, price: products[0].price }
    ]);
  };

  // Remove a product row
  const removeProductRow = (index) => {
    if (orderProducts.length === 1) return;
    setOrderProducts(orderProducts.filter((_, i) => i !== index));
  };

  // Submit Order Checkout
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedUserId) {
      addToast('Please select a customer', 'error');
      return;
    }

    const invalidRow = orderProducts.some(op => !op.productId);
    if (invalidRow) {
      addToast('Please select a product for all rows', 'error');
      return;
    }

    const payload = {
      userId: selectedUserId,
      products: orderProducts.map(op => ({
        productId: op.productId,
        quantity: op.quantity,
        price: op.price
      })),
      totalAmount: calculateTotal(),
      status: orderStatus
    };

    try {
      setSubmitting(true);
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (res.status === 201) {
        addToast('Order placed successfully!', 'success');
        setModalOpen(false);
        fetchData();
      } else {
        addToast(data.message || 'Failed to place order', 'error');
      }
    } catch (err) {
      addToast('Network error, please try again', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Open Status Edit Modal
  const handleEditStatusOpen = (order) => {
    setEditingOrder(order);
    setEditingStatus(order.status);
    setStatusModalOpen(true);
  };

  // Submit Status Change
  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!editingOrder) return;

    try {
      setSubmitting(true);
      const res = await fetch(`/api/orders/${editingOrder._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: editingStatus })
      });
      const data = await res.json();

      if (res.ok) {
        addToast('Order status updated successfully!', 'success');
        setStatusModalOpen(false);
        fetchData();
      } else {
        addToast(data.message || 'Failed to update order status', 'error');
      }
    } catch (err) {
      addToast('Network error, please try again', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Order
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to cancel and delete this order?')) return;

    try {
      const res = await fetch(`/api/orders/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (res.ok) {
        addToast('Order deleted successfully!', 'success');
        fetchData();
      } else {
        addToast(data.message || 'Failed to delete order', 'error');
      }
    } catch (err) {
      addToast('Network error, please try again', 'error');
    }
  };

  return (
    <div>
      <header style={{ marginBottom: '2rem' }}>
        <h1>Orders</h1>
        <p className="subtitle">Track transactions, update status updates, or place new orders</p>
      </header>

      {/* Action panel */}
      <div className="actions-header">
        <div className="search-input-wrapper">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search by customer name..."
            className="form-control search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button onClick={handleCreateOpen} className="btn btn-primary">
          <Plus size={16} />
          <span>New Order</span>
        </button>
      </div>

      {/* Orders Content */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <Loader className="loader" />
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          No orders found. Set up some products and users to place an order.
        </div>
      ) : (
        <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer Name</th>
                  <th>Products (Qty)</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order._id}>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {order._id}
                    </td>
                    <td style={{ fontWeight: 600 }}>{order.userId?.name || 'Unknown User'}</td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                        {order.products?.map((item, index) => (
                          <span key={index} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            • {item.productId?.name || 'Unknown Product'} ({item.quantity})
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--color-cyan)' }}>
                      ₹{order.totalAmount?.toLocaleString('en-IN')}
                    </td>
                    <td>
                      <span className={`badge badge-${order.status}`}>{order.status}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => handleEditStatusOpen(order)}
                          className="btn btn-secondary btn-icon-only"
                          title="Update Order Status"
                        >
                          <ChevronDown size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(order._id)}
                          className="btn btn-danger btn-icon-only"
                          title="Delete Order"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Checkout Form Modal */}
      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal-content-container glass-card" style={{ maxWidth: '650px' }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShoppingCart size={20} style={{ color: 'var(--color-indigo)' }} />
                <h3 className="modal-title">Create Checkout Order</h3>
              </div>
              <button 
                onClick={() => setModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="userId">Customer</label>
                <select
                  id="userId"
                  className="form-control"
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  required
                >
                  {users.map(u => (
                    <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Products Ordered</label>
                {orderProducts.map((row, index) => (
                  <div key={index} className="order-product-row">
                    <div>
                      <select
                        className="form-control"
                        value={row.productId}
                        onChange={(e) => handleProductChange(index, e.target.value)}
                        required
                      >
                        {products.map(p => (
                          <option key={p._id} value={p._id}>{p.name} - ₹{p.price}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <input
                        type="number"
                        min="1"
                        placeholder="Qty"
                        className="form-control"
                        value={row.quantity}
                        onChange={(e) => handleQuantityChange(index, e.target.value)}
                        required
                      />
                    </div>

                    <div>
                      <input
                        type="text"
                        className="form-control"
                        value={`₹${(row.price * row.quantity).toLocaleString('en-IN')}`}
                        disabled
                      />
                    </div>

                    <button 
                      type="button" 
                      onClick={() => removeProductRow(index)}
                      className="btn btn-danger btn-icon-only"
                      disabled={orderProducts.length === 1}
                      style={{ marginBottom: '0px', height: '40px' }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}

                <button 
                  type="button" 
                  onClick={addProductRow} 
                  className="btn btn-secondary" 
                  style={{ marginTop: '0.5rem', padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                >
                  Add Product Line
                </button>
              </div>

              <div className="form-row" style={{ marginTop: '1.5rem' }}>
                <div className="form-group">
                  <label htmlFor="orderStatus">Initial Fulfillment Status</label>
                  <select
                    id="orderStatus"
                    className="form-control"
                    value={orderStatus}
                    onChange={(e) => setOrderStatus(e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                  </select>
                </div>
              </div>

              <div className="order-summary-box">
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Total Estimated Price</span>
                <span className="order-total-amount">₹{calculateTotal().toLocaleString('en-IN')}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '2rem' }}>
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? <Loader className="loader" style={{ width: '16px', height: '16px' }} /> : 'Place Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Status Modal */}
      {statusModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content-container glass-card" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Fulfillment Transition</h3>
              <button 
                onClick={() => setStatusModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleStatusSubmit}>
              <div className="form-group">
                <label htmlFor="editStatus">Order Status</label>
                <select
                  id="editStatus"
                  className="form-control"
                  value={editingStatus}
                  onChange={(e) => setEditingStatus(e.target.value)}
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '2rem' }}>
                <button type="button" onClick={() => setStatusModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? <Loader className="loader" style={{ width: '16px', height: '16px' }} /> : 'Update Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
