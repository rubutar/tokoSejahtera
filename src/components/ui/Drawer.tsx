'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/lib/cn';

type DrawerProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  dirty?: boolean;
  footer?: React.ReactNode;
  children: React.ReactNode;
};

export function Drawer({ open, onClose, title, dirty, footer, children }: DrawerProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [confirmClose, setConfirmClose] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') tryClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, dirty]);

  React.useEffect(() => {
    if (open) {
      const first = ref.current?.querySelector<HTMLElement>(
        'input,select,textarea,button,[tabindex]:not([tabindex="-1"])',
      );
      first?.focus();
    }
  }, [open]);

  function tryClose() {
    if (dirty) {
      setConfirmClose(true);
    } else {
      onClose();
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label={title}>
      <div
        className="absolute inset-0 bg-[#14171A]/50"
        onClick={tryClose}
        data-noprint
      />
      <aside
        ref={ref}
        className={cn(
          'absolute right-0 top-0 flex h-full w-drawer flex-col bg-surface shadow-drawer',
        )}
      >
        <header className="flex h-[72px] items-center justify-between border-b border-line px-6">
          <h2 className="text-[20px] font-bold text-ink">{title}</h2>
          <button
            type="button"
            onClick={tryClose}
            className="inline-flex items-center gap-1 text-[13px] text-ink-2 hover:text-ink"
          >
            <X size={16} strokeWidth={1.75} />
            Tutup (Esc)
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer ? (
          <footer className="flex h-[80px] items-center justify-between border-t border-line px-6">
            {footer}
          </footer>
        ) : null}
      </aside>

      {confirmClose ? (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="w-[400px] rounded-card bg-surface p-5">
            <h3 className="text-[16px] font-bold text-ink">Buang perubahan?</h3>
            <p className="mt-1 text-[13.5px] text-ink-2">
              Perubahan yang belum disimpan akan hilang.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setConfirmClose(false)}>
                Lanjut mengisi
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  setConfirmClose(false);
                  onClose();
                }}
              >
                Buang
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function DrawerFooter({ children }: { children: React.ReactNode }) {
  return (
    <>
      <span className="text-[12px] text-ink-2">* wajib diisi</span>
      <div className="flex items-center gap-2">{children}</div>
    </>
  );
}
