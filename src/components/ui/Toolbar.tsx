'use client';

import * as React from 'react';
import { Search } from 'lucide-react';

type Props = {
  placeholder?: string;
  defaultValue?: string;
  name?: string;
  action?: string;
  children?: React.ReactNode;
};

export function SearchInput({
  placeholder = 'Cari kode atau nama',
  defaultValue,
  name = 'q',
}: {
  placeholder?: string;
  defaultValue?: string;
  name?: string;
}) {
  return (
    <div className="relative">
      <Search
        size={16}
        strokeWidth={1.75}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3"
      />
      <input
        type="search"
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-10 w-[320px] rounded-ctl border border-line bg-surface pl-9 pr-3 text-[13.5px] text-ink placeholder:text-ink-3 focus:border-2 focus:border-ink focus:outline-none focus:-m-px"
      />
    </div>
  );
}

export function Toolbar({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}
