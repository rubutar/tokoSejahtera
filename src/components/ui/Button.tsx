'use client';

import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  loading?: boolean;
  icon?: React.ReactNode;
};

const base =
  'inline-flex items-center justify-center gap-2 h-10 px-4 rounded-ctl text-[13.5px] font-semibold ' +
  'transition-colors disabled:opacity-50 disabled:cursor-not-allowed';

const variants: Record<Variant, string> = {
  primary: 'bg-accent text-accent-on hover:bg-accent-hover',
  secondary: 'bg-surface text-ink border border-line hover:bg-surface-sub',
  ghost: 'text-ink hover:bg-surface-sub',
  danger: 'text-danger border border-danger-line hover:bg-danger-bg',
};

export const Button = React.forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = 'secondary', loading, icon, className, children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn(base, variants[variant], className)}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : icon}
      {children}
    </button>
  );
});
