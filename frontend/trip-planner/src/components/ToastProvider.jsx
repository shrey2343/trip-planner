import { createContext, useContext, useState, useCallback, useMemo } from 'react';

const ToastContext = createContext(null);

let idCounter = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback((message, options = {}) => {
    const id = ++idCounter;
    const toast = {
      id,
      message,
      type: options.type || 'info', // 'success' | 'error' | 'info' | 'warning'
      duration: options.duration ?? 3000,
    };
    setToasts((prev) => [...prev, toast]);
    if (toast.duration > 0) {
      setTimeout(() => remove(id), toast.duration);
    }
  }, [remove]);

  const api = useMemo(() => ({
    push,
    success: (msg, opts) => push(msg, { ...opts, type: 'success' }),
    error: (msg, opts) => push(msg, { ...opts, type: 'error' }),
    info: (msg, opts) => push(msg, { ...opts, type: 'info' }),
    warning: (msg, opts) => push(msg, { ...opts, type: 'warning' }),
  }), [push]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {toasts.map((t) => (
          <div key={t.id}
               style={{
                 minWidth: 280,
                 maxWidth: 420,
                 background: t.type === 'success' ? '#10B981' : t.type === 'error' ? '#EF4444' : t.type === 'warning' ? '#F59E0B' : '#3B82F6',
                 color: 'white',
                 padding: '12px 14px',
                 borderRadius: 8,
                 boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                 display: 'flex',
                 alignItems: 'center',
                 justifyContent: 'space-between',
                 gap: 12
               }}>
            <div style={{ whiteSpace: 'pre-wrap' }}>{t.message}</div>
            <button onClick={() => remove(t.id)} style={{ color: 'white', opacity: 0.9, background: 'transparent', border: 0, cursor: 'pointer' }}>✕</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
  return ctx;
};


