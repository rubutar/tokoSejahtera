'use client';

import * as React from 'react';
import { Check, TriangleAlert, Undo2 } from 'lucide-react';
import { cn } from '@/lib/cn';

type Toast = {
  id: number;
  tone: 'ok' | 'danger';
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
};

type Ctx = {
  show: (t: Omit<Toast, 'id'>) => void;
};

const ToastCtx = React.createContext<Ctx | null>(null);

export function useToast() {
  const ctx = React.useContext(ToastCtx);
  if (!ctx) throw new Error('useToast harus dipakai di dalam ToastProvider');
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);
  const idRef = React.useRef(0);
  const hoverRef = React.useRef<Record<number, boolean>>({});

  const dismiss = React.useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const show = React.useCallback<Ctx['show']>(
    (t) => {
      const id = ++idRef.current;
      setToasts((prev) => [...prev, { id, ...t }]);
      const tick = () => {
        setTimeout(() => {
          if (hoverRef.current[id]) {
            tick();
          } else {
            dismiss(id);
          }
        }, 6000);
      };
      tick();
    },
    [dismiss],
  );

  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      <div
        className="pointer-events-none fixed bottom-6 right-6 z-50 flex flex-col gap-2"
        data-noprint
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            onMouseEnter={() => (hoverRef.current[t.id] = true)}
            onMouseLeave={() => (hoverRef.current[t.id] = false)}
            className={cn(
              'pointer-events-auto flex min-w-[320px] max-w-[440px] items-center gap-3 rounded-card bg-surface p-3 shadow-toast',
              'border-l-[4px]',
              t.tone === 'ok' ? 'border-l-ok' : 'border-l-danger',
            )}
          >
            {t.tone === 'ok' ? (
              <Check size={16} strokeWidth={1.75} className="text-ok" />
            ) : (
              <TriangleAlert size={16} strokeWidth={1.75} className="text-danger" />
            )}
            <p className="flex-1 text-[13.5px] font-medium text-ink">{t.message}</p>
            {t.onUndo ? (
              <button
                type="button"
                onClick={() => {
                  t.onUndo?.();
                  dismiss(t.id);
                }}
                className="inline-flex items-center gap-1 text-[13px] font-bold text-ink hover:underline"
              >
                <Undo2 size={14} strokeWidth={1.75} />
                {t.undoLabel ?? 'Urungkan'}
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
