import Link from 'next/link';
import { Plus } from 'lucide-react';
import { db } from '@/lib/db';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/layout/PageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { Pagination } from '@/components/ui/Table';
import { SearchInput, Toolbar } from '@/components/ui/Toolbar';
import { Select } from '@/components/ui/Field';
import { BarangTable } from './BarangTable';
import { BarangDrawer } from './BarangDrawer';
import { statusStok } from '@/lib/stokStatus';

const PAGE_SIZE = 10;

type SearchParams = {
  q?: string;
  kategori?: string;
  status?: string;
  page?: string;
  tambah?: string;
  ubah?: string;
};

export default async function BarangPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? '').trim();
  const kategoriId = sp.kategori ? Number(sp.kategori) : undefined;
  const status = sp.status ?? 'semua';
  const page = Math.max(1, Number(sp.page ?? '1'));

  const [kategori, barangSemua, totalKategori] = await Promise.all([
    db.kategori.findMany({ orderBy: { nama: 'asc' } }),
    db.barang.findMany({
      where: {
        aktif: true,
        ...(kategoriId ? { kategoriId } : {}),
        ...(q
          ? {
              OR: [
                { kode: { contains: q, mode: 'insensitive' as const } },
                { nama: { contains: q, mode: 'insensitive' as const } },
              ],
            }
          : {}),
      },
      include: { kategori: true },
      orderBy: { kode: 'asc' },
    }),
    db.kategori.count(),
  ]);

  const filtered =
    status === 'semua'
      ? barangSemua
      : barangSemua.filter((b) => {
          const s = statusStok(b.stok, b.stokMinimum);
          return s.toLowerCase() === status;
        });

  const total = filtered.length;
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((b) => ({
    kode: b.kode,
    nama: b.nama,
    kategori: b.kategori.nama,
    satuan: b.satuan,
    hargaJual: b.hargaJual,
    stok: b.stok,
    stokMinimum: b.stokMinimum,
  }));

  const drawerMode: 'tambah' | 'ubah' | null = sp.tambah
    ? 'tambah'
    : sp.ubah
      ? 'ubah'
      : null;
  const barangUbah = sp.ubah ? barangSemua.find((b) => b.kode === sp.ubah) ?? null : null;

  const menipis = barangSemua.filter((b) => statusStok(b.stok, b.stokMinimum) !== 'Aman').length;

  const buildHref = (page: number) => {
    const u = new URLSearchParams();
    if (q) u.set('q', q);
    if (kategoriId) u.set('kategori', String(kategoriId));
    if (status !== 'semua') u.set('status', status);
    u.set('page', String(page));
    return `/barang?${u.toString()}`;
  };

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Master Data' }, { label: 'Data Barang' }]}
        title="Data Barang"
        subtitle={
          menipis > 0 ? `${menipis} perlu dipesan ulang` : 'Semua stok aman'
        }
        subtitleTone={menipis > 0 ? 'warn' : 'default'}
        right={
          <Link href="/barang?tambah=1">
            <Button variant="primary" icon={<Plus size={16} strokeWidth={1.75} />}>
              Tambah barang
            </Button>
          </Link>
        }
      />

      <Tabs
        tabs={[
          { label: 'Barang', href: '/barang', count: barangSemua.length, active: true },
          { label: 'Kategori', href: '/barang/kategori', count: totalKategori },
        ]}
      />

      <form className="mt-5" action="/barang">
        <Toolbar>
          <SearchInput defaultValue={q} />
          <Select name="kategori" defaultValue={sp.kategori ?? ''} className="w-[220px]">
            <option value="">Semua kategori</option>
            {kategori.map((k) => (
              <option key={k.id} value={k.id}>
                {k.nama}
              </option>
            ))}
          </Select>
          <Select name="status" defaultValue={status} className="w-[180px]">
            <option value="semua">Semua status</option>
            <option value="aman">Aman</option>
            <option value="menipis">Menipis</option>
            <option value="habis">Habis</option>
          </Select>
          <Button type="submit" variant="secondary">
            Terapkan
          </Button>
        </Toolbar>
      </form>

      <div className="mt-4">
        <BarangTable rows={rows} />
      </div>

      <Pagination
        page={page}
        pageSize={PAGE_SIZE}
        total={total}
        label="barang"
        hrefFor={buildHref}
      />

      {drawerMode ? (
        <BarangDrawer
          open
          mode={drawerMode}
          kategori={kategori.map((k) => ({ id: k.id, nama: k.nama }))}
          barang={
            barangUbah
              ? {
                  kode: barangUbah.kode,
                  nama: barangUbah.nama,
                  kategoriId: barangUbah.kategoriId,
                  satuan: barangUbah.satuan as any,
                  hargaBeli: barangUbah.hargaBeli,
                  hargaJual: barangUbah.hargaJual,
                  stok: barangUbah.stok,
                  stokMinimum: barangUbah.stokMinimum,
                }
              : null
          }
        />
      ) : null}
    </>
  );
}
