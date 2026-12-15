'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Archive, User } from 'lucide-react';
import { cn } from '@/lib/cn';

type Item = { label: string; href: string };
type Group = { label?: string; items: Item[] };

const GROUPS: Group[] = [
  { items: [{ label: 'Ringkasan', href: '/' }] },
  {
    label: 'Master Data',
    items: [
      { label: 'Data Barang', href: '/barang' },
      { label: 'Supplier', href: '/supplier' },
    ],
  },
  {
    label: 'Transaksi',
    items: [
      { label: 'Barang Masuk', href: '/barang-masuk' },
      { label: 'Rekap Penjualan', href: '/penjualan' },
    ],
  },
  {
    label: 'Analisis',
    items: [
      { label: 'Stok Barang', href: '/stok' },
      { label: 'Laporan', href: '/laporan' },
      { label: 'Peramalan', href: '/peramalan' },
    ],
  },
];

function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(href + '/');
}

export function Sidebar({ namaLengkap }: { namaLengkap: string }) {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-sidebar flex-col bg-side text-side-text" data-noprint>
      <div className="flex items-center gap-2.5 px-5 pt-6">
        <div className="flex h-[34px] w-[34px] items-center justify-center rounded-[7px] bg-accent text-accent-on">
          <Archive size={18} strokeWidth={1.75} />
        </div>
        <div className="leading-tight">
          <p className="text-[15px] font-bold text-white">Sejahtera Besi</p>
          <p className="text-[11.5px] text-side-mute">Sistem persediaan</p>
        </div>
      </div>

      <nav className="mt-6 flex-1 overflow-y-auto px-3 pb-4">
        {GROUPS.map((g, i) => (
          <div key={i} className={cn(i > 0 && 'mt-5')}>
            {g.label ? (
              <p className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-side-mute">
                {g.label}
              </p>
            ) : null}
            <ul className="flex flex-col gap-0.5">
              {g.items.map((it) => {
                const active = isActive(pathname, it.href);
                return (
                  <li key={it.href} className="relative">
                    {active ? (
                      <span className="absolute -left-3 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded bg-accent" />
                    ) : null}
                    <Link
                      href={it.href}
                      className={cn(
                        'block h-9 rounded-[6px] px-3 leading-9 text-[13.5px]',
                        active
                          ? 'bg-side-hi font-semibold text-white'
                          : 'hover:bg-side-hi hover:text-white',
                      )}
                    >
                      {it.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-[#2B3036] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-side-hi">
            <User size={16} strokeWidth={1.75} />
          </div>
          <div className="leading-tight">
            <p className="text-[13px] font-semibold text-white">{namaLengkap}</p>
            <p className="text-[11.5px] text-side-mute">Pemilik toko</p>
          </div>
        </div>
        <form action="/api/logout" method="post" className="mt-3">
          <button
            type="submit"
            className="text-[12.5px] text-side-mute hover:text-white hover:underline"
          >
            Keluar
          </button>
        </form>
      </div>
    </aside>
  );
}
