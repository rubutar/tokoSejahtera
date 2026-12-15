'use client';

import * as React from 'react';
import { TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';

type FieldProps = {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  htmlFor?: string;
  children: React.ReactNode;
};

export function Field({ label, required, hint, error, htmlFor, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-[13px] font-semibold text-ink">
        {label}
        {required ? <span className="ml-0.5 text-ink-2">*</span> : null}
      </label>
      {children}
      {error ? (
        <div className="flex items-center gap-1 text-[12px] font-medium text-danger">
          <TriangleAlert size={12} strokeWidth={1.75} />
          <span>{error}</span>
        </div>
      ) : hint ? (
        <p className="text-[12px] font-normal text-ink-2">{hint}</p>
      ) : null}
    </div>
  );
}

const controlBase =
  'h-10 w-full rounded-ctl bg-surface px-3 text-[13.5px] text-ink placeholder:text-ink-3 ' +
  'border border-line focus:outline-none focus:border-2 focus:border-ink focus:-m-px ' +
  'disabled:bg-surface-sub disabled:text-ink-2';

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
  mono?: boolean;
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, invalid, mono, ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      className={cn(
        controlBase,
        invalid && 'border-2 border-danger focus:border-danger -m-px',
        mono && 'font-mono tabular-nums',
        className,
      )}
      {...rest}
    />
  );
});

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean };

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, invalid, children, ...rest },
  ref,
) {
  return (
    <select
      ref={ref}
      className={cn(
        controlBase,
        'appearance-none bg-[url("data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%235B636D%27 stroke-width=%271.75%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27><polyline points=%276 9 12 15 18 9%27/></svg>")] bg-no-repeat bg-[right_12px_center] pr-10',
        invalid && 'border-2 border-danger focus:border-danger -m-px',
        className,
      )}
      {...rest}
    >
      {children}
    </select>
  );
});

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean };

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, invalid, ...rest },
  ref,
) {
  return (
    <textarea
      ref={ref}
      className={cn(
        'w-full rounded-ctl bg-surface px-3 py-2 text-[13.5px] text-ink placeholder:text-ink-3 ' +
          'border border-line focus:outline-none focus:border-2 focus:border-ink focus:-m-px ' +
          'disabled:bg-surface-sub disabled:text-ink-2',
        invalid && 'border-2 border-danger focus:border-danger -m-px',
        className,
      )}
      {...rest}
    />
  );
});
