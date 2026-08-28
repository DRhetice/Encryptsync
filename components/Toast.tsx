'use client';

import { createContext, useCallback, useContext, useState, ReactNode } from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

interface ToastItem {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface ToastContextType {
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const ToastContext = createContext<ToastContextType>({ showToast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

let idCounter = 0;

const TOAST_ICONS = {
  success: { Icon: CheckCircle2, label: 'Succès' },
  error: { Icon: AlertCircle, label: 'Erreur' },
  info: { Icon: Info, label: 'Information' },
} as const;

const ToastIcon = ({ type }: { type: ToastItem['type'] }) => {
  const { Icon, label } = TOAST_ICONS[type];
  return <Icon size={16} role="img" aria-label={label} />;
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = ++idCounter;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 2500);
  }, []);

  const color = {
    success: '#44f6a3',
    error: '#ffb4ab',
    info: '#00f2ff',
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-20 right-4 md:bottom-6 z-[100] flex flex-col gap-2 max-w-[calc(100vw-2rem)]">
        {toasts.map(t => (
          <div
            key={t.id}
            className="flex items-center gap-2 px-4 py-2.5 rounded-[0.5rem] text-sm font-medium"
            style={{
              background: 'var(--bg-panel-solid)',
              border: `1px solid ${color[t.type]}30`,
              color: color[t.type],
              fontFamily: 'Manrope, sans-serif',
              boxShadow: 'var(--shadow)',
              animation: 'fade-up 0.3s ease forwards',
              minWidth: 200,
            }}
          >
            <ToastIcon type={t.type} />
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
