'use client';

import Link from 'next/link';
import { cn } from '@/lib/cn';

export type Tab = {
  label: string;
  href: string;
  count?: number;
  active?: boolean;
};

export function Tabs({ tabs }: { tabs: Tab[] }) {
  return (
    <div className="border-b border-line">
      <div className="flex items-center gap-6">
        {tabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className={cn(
              'relative inline-flex items-center gap-1.5 pb-2 text-[14.5px]',
              t.active ? 'font-bold text-ink' : 'font-medium text-ink-2 hover:text-ink',
            )}
          >
            <span>{t.label}</span>
            {typeof t.count === 'number' ? (
              <span className="font-mono tabular-nums text-ink-3">({t.count})</span>
            ) : null}
            {t.active ? (
              <span className="absolute -bottom-px left-0 right-0 h-[2.5px] bg-ink" />
            ) : null}
          </Link>
        ))}
      </div>
    </div>
  );
}
