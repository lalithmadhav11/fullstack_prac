import React, { useState, useEffect } from 'react';
import { Users, ShoppingBag, ShoppingCart, DollarSign, ArrowRight, Loader } from 'lucide-react';

export default function DashboardView({ setActiveTab }) {
  const [stats, setStats] = useState({
    usersCount: 0,
    productsCount: 0,
    ordersCount: 0,
    totalSales: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentOrders, setRecentOrders] = useState([]);
  const [statusCounts, setStatusCounts] = useState({
    pending: 0,
    confirmed: 0,
    shipped: 0,
    delivered: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch Users
        const usersRes = await fetch('/api/users');
        const users = await usersRes.json();
        
        // Fetch Products
        const productsRes = await fetch('/api/products');
        const products = await productsRes.json();
        
        // Fetch Orders
        const ordersRes = await fetch('/api/orders');
        const orders = await ordersRes.json();
        
        // Calculations
        const sales = orders.reduce((acc, order) => acc + (order.totalAmount || 0), 0);
        
        const counts = { pending: 0, confirmed: 0, shipped: 0, delivered: 0 };
        orders.forEach(o => {
          if (counts[o.status] !== undefined) {
            counts[o.status]++;
          }
        });

        setStats({
          usersCount: users.length,
          productsCount: products.length,
          ordersCount: orders.length,
          totalSales: sales
        });
        
        setStatusCounts(counts);
        
        // Sort and get recent orders
        const sortedOrders = [...orders]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5);
        setRecentOrders(sortedOrders);

      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <Loader className="loader" />
      </div>
    );
  }

  // Calculate percentages for the distribution bar
  const total = stats.ordersCount || 1;
  const pct = {
    pending: (statusCounts.pending / total) * 100,
    confirmed: (statusCounts.confirmed / total) * 100,
    shipped: (statusCounts.shipped / total) * 100,
    delivered: (statusCounts.delivered / total) * 100,
  };

  return (
    <div>
      <header style={{ marginBottom: '2rem' }}>
        <h1>Overview</h1>
        <p className="subtitle">Real-time statistics and summaries of your shop operations</p>
      </header>

      {/* Metrics Grid */}
      <div className="dashboard-grid">
        <div className="glass-card stat-card" style={{ '--accent-color': 'var(--color-indigo)' }}>
          <div className="stat-header">
            <span>Total Customers</span>
            <Users size={16} style={{ color: 'var(--color-indigo)' }} />
          </div>
          <div className="stat-value">{stats.usersCount}</div>
          <div className="stat-desc">Registered users in database</div>
        </div>

        <div className="glass-card stat-card" style={{ '--accent-color': 'var(--color-cyan)' }}>
          <div className="stat-header">
            <span>Active Products</span>
            <ShoppingBag size={16} style={{ color: 'var(--color-cyan)' }} />
          </div>
          <div className="stat-value">{stats.productsCount}</div>
          <div className="stat-desc">Products in inventory catalog</div>
        </div>

        <div className="glass-card stat-card" style={{ '--accent-color': 'var(--color-purple)' }}>
          <div className="stat-header">
            <span>Orders Placed</span>
            <ShoppingCart size={16} style={{ color: 'var(--color-purple)' }} />
          </div>
          <div className="stat-value">{stats.ordersCount}</div>
          <div className="stat-desc">Customer orders processed</div>
        </div>

        <div className="glass-card stat-card" style={{ '--accent-color': 'var(--color-emerald)' }}>
          <div className="stat-header">
            <span>Revenue</span>
            <DollarSign size={16} style={{ color: 'var(--color-emerald)' }} />
          </div>
          <div className="stat-value">₹{stats.totalSales.toLocaleString('en-IN')}</div>
          <div className="stat-desc">Total checkout order amount</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem', flexWrap: 'wrap' }} className="responsive-split">
        {/* Recent Orders Card */}
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ marginBottom: 0 }}>Recent Orders</h2>
            <button onClick={() => setActiveTab('orders')} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
              <span>View All</span>
              <ArrowRight size={14} />
            </button>
          </div>
          
          {recentOrders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-secondary)' }}>
              No orders found. Set up some users/products and create your first order!
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Status</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td>
                        <span style={{ fontWeight: 600 }}>{order.userId?.name || 'Unknown User'}</span>
                      </td>
                      <td>
                        <span className={`badge badge-${order.status}`}>{order.status}</span>
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        ₹{order.totalAmount?.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Order Status Distribution Chart Card */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h2>Order Fulfillment</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
              Current distribution of orders by processing state.
            </p>
            
            {stats.ordersCount === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-secondary)' }}>
                No distribution data.
              </div>
            ) : (
              <div>
                {/* Distribution Bar */}
                <div style={{ 
                  display: 'flex', 
                  height: '14px', 
                  borderRadius: '999px', 
                  overflow: 'hidden', 
                  marginBottom: '2rem',
                  background: 'rgba(255,255,255,0.05)'
                }}>
                  {pct.pending > 0 && <div style={{ width: `${pct.pending}%`, background: 'var(--color-amber)' }} />}
                  {pct.confirmed > 0 && <div style={{ width: `${pct.confirmed}%`, background: 'var(--color-indigo)' }} />}
                  {pct.shipped > 0 && <div style={{ width: `${pct.shipped}%`, background: 'var(--color-cyan)' }} />}
                  {pct.delivered > 0 && <div style={{ width: `${pct.delivered}%`, background: 'var(--color-emerald)' }} />}
                </div>

                {/* Legend list */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div style={legendItemStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ ...dotStyle, backgroundColor: 'var(--color-amber)' }}></span>
                      <span>Pending</span>
                    </div>
                    <span style={countStyle}>{statusCounts.pending} ({pct.pending.toFixed(0)}%)</span>
                  </div>
                  <div style={legendItemStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ ...dotStyle, backgroundColor: 'var(--color-indigo)' }}></span>
                      <span>Confirmed</span>
                    </div>
                    <span style={countStyle}>{statusCounts.confirmed} ({pct.confirmed.toFixed(0)}%)</span>
                  </div>
                  <div style={legendItemStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ ...dotStyle, backgroundColor: 'var(--color-cyan)' }}></span>
                      <span>Shipped</span>
                    </div>
                    <span style={countStyle}>{statusCounts.shipped} ({pct.shipped.toFixed(0)}%)</span>
                  </div>
                  <div style={legendItemStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ ...dotStyle, backgroundColor: 'var(--color-emerald)' }}></span>
                      <span>Delivered</span>
                    </div>
                    <span style={countStyle}>{statusCounts.delivered} ({pct.delivered.toFixed(0)}%)</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Dynamic styling for responsive split */}
      <style>{`
        @media (max-width: 900px) {
          .responsive-split {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}

const legendItemStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  fontSize: '0.875rem',
  fontWeight: 500
};

const dotStyle = {
  display: 'inline-block',
  width: '8px',
  height: '8px',
  borderRadius: '50%',
};

const countStyle = {
  color: 'var(--text-secondary)',
  fontWeight: 600
};
