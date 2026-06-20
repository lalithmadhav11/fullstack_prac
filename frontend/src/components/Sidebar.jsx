import React from 'react';
import { LayoutDashboard, Users, ShoppingBag, ShoppingCart, Activity } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', name: 'Users', icon: Users },
    { id: 'products', name: 'Products', icon: ShoppingBag },
    { id: 'orders', name: 'Orders', icon: ShoppingCart },
  ];

  return (
    <div style={sidebarStyle}>
      <div style={logoContainerStyle}>
        <Activity size={24} style={{ color: 'var(--color-indigo)' }} />
        <span style={logoTextStyle}>StoreManager</span>
      </div>
      
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flexGrow: 1 }}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={itemStyle(isActive)}
            >
              <Icon size={18} style={{ color: isActive ? 'var(--color-indigo)' : 'var(--text-secondary)' }} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div style={footerStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={statusIndicatorStyle}></div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Connected to API</span>
        </div>
        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>v1.0.0</div>
      </div>
    </div>
  );
}

const sidebarStyle = {
  width: '260px',
  background: 'rgba(15, 17, 26, 0.8)',
  borderRight: '1px solid var(--glass-border)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
  padding: '2rem 1.25rem',
  display: 'flex',
  flexDirection: 'column',
  height: '100vh',
  position: 'sticky',
  top: 0,
  zIndex: 100,
};

const logoContainerStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  marginBottom: '2.5rem',
  paddingLeft: '0.5rem',
};

const logoTextStyle = {
  fontSize: '1.25rem',
  fontWeight: '700',
  letterSpacing: '-0.03em',
  background: 'linear-gradient(135deg, #fff 0%, #a855f7 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  display: 'inline-block',
};

const itemStyle = (isActive) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  padding: '0.75rem 1rem',
  width: '100%',
  border: 'none',
  borderRadius: '10px',
  background: isActive ? 'rgba(99, 102, 241, 0.08)' : 'transparent',
  border: '1px solid',
  borderColor: isActive ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
  color: isActive ? '#fff' : 'var(--text-secondary)',
  fontSize: '0.9rem',
  fontWeight: isActive ? '600' : '500',
  textAlign: 'left',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  outline: 'none',
});

const footerStyle = {
  marginTop: 'auto',
  paddingTop: '1.5rem',
  borderTop: '1px solid rgba(255, 255, 255, 0.04)',
};

const statusIndicatorStyle = {
  width: '6px',
  height: '6px',
  borderRadius: '50%',
  backgroundColor: 'var(--color-emerald)',
  boxShadow: '0 0 8px var(--color-emerald)',
};
