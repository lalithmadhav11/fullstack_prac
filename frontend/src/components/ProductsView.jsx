import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, X, ShoppingBag, Loader, AlertTriangle } from 'lucide-react';

export default function ProductsView({ addToast }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  
  // Form State
  const [editingProductId, setEditingProductId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    quantity: '',
    category: ''
  });
  const [submitting, setSubmitting] = useState(false);

  // Fetch Products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/products');
      const data = await res.json();
      if (res.ok) {
        setProducts(data);
      } else {
        addToast(data.message || 'Failed to fetch products', 'error');
      }
    } catch (err) {
      addToast('Error contacting backend server', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Get unique categories for filtering
  const categories = ['All', ...new Set(products.map(p => p.category))];

  // Filter Products
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name?.toLowerCase().includes(search.toLowerCase()) || 
                          product.description?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Open Modal for Create
  const handleCreateOpen = () => {
    setEditingProductId(null);
    setFormData({ name: '', description: '', price: '', quantity: '', category: '' });
    setModalOpen(true);
  };

  // Open Modal for Edit
  const handleEditOpen = (product) => {
    setEditingProductId(product._id);
    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price !== undefined ? product.price.toString() : '',
      quantity: product.quantity !== undefined ? product.quantity.toString() : '',
      category: product.category || ''
    });
    setModalOpen(true);
  };

  // Handle Input Changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Submit Form
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validations
    if (!formData.name.trim() || !formData.description.trim() || !formData.category.trim()) {
      addToast('Please fill out all fields', 'error');
      return;
    }

    const priceNum = parseFloat(formData.price);
    const quantityNum = parseInt(formData.quantity);

    if (isNaN(priceNum) || priceNum < 0) {
      addToast('Price must be a positive number', 'error');
      return;
    }

    if (isNaN(quantityNum) || quantityNum < 0) {
      addToast('Quantity must be a positive integer', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const url = editingProductId ? `/api/products/${editingProductId}` : '/api/products';
      const method = editingProductId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          price: priceNum,
          quantity: quantityNum
        })
      });
      const data = await res.json();

      if (res.status === 200 || res.status === 201) {
        addToast(editingProductId ? 'Product updated successfully!' : 'Product created successfully!', 'success');
        setModalOpen(false);
        fetchProducts();
      } else {
        addToast(data.message || 'Action failed', 'error');
      }
    } catch (err) {
      addToast('Network error, please try again', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Product
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (res.ok) {
        addToast('Product deleted successfully!', 'success');
        fetchProducts();
      } else {
        addToast(data.message || 'Failed to delete product', 'error');
      }
    } catch (err) {
      addToast('Network error, please try again', 'error');
    }
  };

  return (
    <div>
      <header style={{ marginBottom: '2rem' }}>
        <h1>Products</h1>
        <p className="subtitle">Manage store catalog, prices, categories, and inventory stock levels</p>
      </header>

      {/* Action panel */}
      <div className="actions-header">
        <div style={{ display: 'flex', gap: '0.75rem', flexGrow: 1, maxWidth: '600px', flexWrap: 'wrap' }}>
          <div className="search-input-wrapper">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search products..."
              className="form-control search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <select 
            className="form-control" 
            style={{ width: '160px' }}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <button onClick={handleCreateOpen} className="btn btn-primary">
          <Plus size={16} />
          <span>Add Product</span>
        </button>
      </div>

      {/* Categories Bar */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`btn ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', borderRadius: '20px' }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Products Content */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <Loader className="loader" />
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          No products found. Add a product or choose another category filter.
        </div>
      ) : (
        <div className="products-grid">
          {filteredProducts.map((product) => {
            const isLowStock = product.quantity < 5;
            return (
              <div key={product._id} className="glass-card product-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <span className="badge" style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-secondary)', padding: '0.2rem 0.5rem' }}>
                    {product.category}
                  </span>
                  
                  {isLowStock && (
                    <span className="badge badge-pending" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.2rem 0.5rem' }}>
                      <AlertTriangle size={12} />
                      <span>Low Stock</span>
                    </span>
                  )}
                </div>

                <div className="product-title">{product.name}</div>
                <div className="product-desc">{product.description}</div>

                <div className="product-footer">
                  <div>
                    <div className="product-price">₹{product.price?.toLocaleString('en-IN')}</div>
                    <div className="product-qty">{product.quantity} in stock</div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <button
                      onClick={() => handleEditOpen(product)}
                      className="btn btn-secondary btn-icon-only"
                      title="Edit Product"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => handleDelete(product._id)}
                      className="btn btn-danger btn-icon-only"
                      title="Delete Product"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Glassmorphic Form Modal */}
      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal-content-container glass-card">
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShoppingBag size={20} style={{ color: 'var(--color-cyan)' }} />
                <h3 className="modal-title">{editingProductId ? 'Edit Product Details' : 'Add New Product'}</h3>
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
                <label htmlFor="name">Product Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  placeholder="e.g. Mechanical Keyboard"
                  className="form-control"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="category">Category</label>
                <input
                  type="text"
                  id="category"
                  name="category"
                  placeholder="e.g. Electronics, Books, Fashion"
                  className="form-control"
                  value={formData.category}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="price">Price (₹)</label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    className="form-control"
                    value={formData.price}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="quantity">Stock Quantity</label>
                  <input
                    type="number"
                    id="quantity"
                    name="quantity"
                    placeholder="0"
                    min="0"
                    className="form-control"
                    value={formData.quantity}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  placeholder="Enter high-level details of the product..."
                  className="form-control"
                  rows="3"
                  style={{ resize: 'vertical' }}
                  value={formData.description}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '2rem' }}>
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? <Loader className="loader" style={{ width: '16px', height: '16px' }} /> : (editingProductId ? 'Save Changes' : 'Add Product')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
