import React from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (!toasts.length) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.type || ''}`}>
          <span>{toast.message}</span>
          <button
            type="button"
            className="btn-ghost"
            style={{ border: 'none', padding: 4, borderRadius: 6, cursor: 'pointer' }}
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
