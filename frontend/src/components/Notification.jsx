import React, { useEffect } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';

export default function Notification({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`toast ${type === 'success' ? 'toast-success' : 'toast-error'}`}>
      {type === 'success' ? (
        <CheckCircle size={18} style={{ color: 'var(--color-emerald)' }} />
      ) : (
        <XCircle size={18} style={{ color: 'var(--color-rose)' }} />
      )}
      <div style={{ flexGrow: 1, fontSize: '0.85rem', fontWeight: 500 }}>
        {message}
      </div>
      <button 
        onClick={onClose} 
        style={{ 
          background: 'none', 
          border: 'none', 
          cursor: 'pointer', 
          color: 'var(--text-muted)',
          display: 'flex',
          padding: '2px'
        }}
      >
        <X size={14} />
      </button>
    </div>
  );
}
