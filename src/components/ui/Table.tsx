import * as React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/cn';

export type Column<T> = {
  key: string;
  header: React.ReactNode;
  align?: 'left' | 'right';
  mono?: boolean;
  width?: string;
  render: (row: T) => React.ReactNode;
};

type TableProps<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  highlightKey?: string | number | null;
  empty?: React.ReactNode;
};

export function Table<T>({ columns, rows, rowKey, highlightKey, empty }: TableProps<T>) {
  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface">
      <table className="w-full border-collapse text-[13.5px]">
        <thead className="bg-surface-sub">
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                style={{ width: c.width }}
                className={cn(
                  'h-10 px-4 text-[12px] font-semibold text-ink-2',
                  c.align === 'right' ? 'text-right' : 'text-left',
                )}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="py-10 text-center text-ink-2">
                {empty ?? 'Belum ada data.'}
              </td>
            </tr>
          ) : (
            rows.map((row) => {
              const k = rowKey(row);
              return (
                <tr
                  key={k}
                  className={cn(
                    'border-t border-line-soft transition-colors hover:bg-surface-sub',
                    highlightKey === k && 'bg-highlight',
                  )}
                  style={{ height: 52 }}
                >
                  {columns.map((c) => (
                    <td
                      key={c.key}
                      className={cn(
                        'px-4 align-middle',
                        c.align === 'right' ? 'text-right' : 'text-left',
                        c.mono && 'font-mono tabular-nums',
                      )}
                    >
                      {c.render(row)}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

type PaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  label: string;
  hrefFor: (page: number) => string;
};

export function Pagination({ page, pageSize, total, label, hrefFor }: PaginationProps) {
  if (total === 0) return null;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const nums: number[] = [];
  for (let i = 1; i <= pages; i++) nums.push(i);
  return (
    <div className="mt-4 flex items-center justify-between text-[12.5px] text-ink-2">
      <div>
        Menampilkan <span className="num">{from}</span>–<span className="num">{to}</span> dari{' '}
        <span className="num">{total}</span> {label}
      </div>
      <div className="flex items-center gap-1">
        <Link
          href={hrefFor(Math.max(1, page - 1))}
          className={cn(
            'rounded-ctl border border-line px-3 py-1 hover:bg-surface-sub',
            page === 1 && 'pointer-events-none opacity-50',
          )}
        >
          Sebelumnya
        </Link>
        {nums.map((n) => (
          <Link
            key={n}
            href={hrefFor(n)}
            className={cn(
              'num rounded-ctl px-3 py-1 hover:bg-surface-sub',
              n === page ? 'border border-ink text-ink' : 'text-ink-2',
            )}
          >
            {n}
          </Link>
        ))}
        <Link
          href={hrefFor(Math.min(pages, page + 1))}
          className={cn(
            'rounded-ctl border border-line px-3 py-1 hover:bg-surface-sub',
            page === pages && 'pointer-events-none opacity-50',
          )}
        >
          Berikutnya
        </Link>
      </div>
    </div>
  );
}
