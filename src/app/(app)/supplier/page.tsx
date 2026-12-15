import Link from 'next/link';
import { Plus } from 'lucide-react';
import { db } from '@/lib/db';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Column, Table } from '@/components/ui/Table';
import { SupplierDrawer } from './SupplierDrawer';

type Row = {
  id: number;
  nama: string;
  telepon: string | null;
  alamat: string | null;
  jumlahMasuk: number;
  aktif: boolean;
};

export default async function SupplierPage({
  searchParams,
}: {
  searchParams: Promise<{ tambah?: string; ubah?: string }>;
}) {
  const sp = await searchParams;
  const suppliers = await db.supplier.findMany({
    include: { _count: { select: { barangMasuk: true } } },
    orderBy: { nama: 'asc' },
  });

  const rows: Row[] = suppliers.map((s) => ({
    id: s.id,
    nama: s.nama,
    telepon: s.telepon,
    alamat: s.alamat,
    jumlahMasuk: s._count.barangMasuk,
    aktif: s.aktif,
  }));

  const columns: Column<Row>[] = [
    {
      key: 'nama',
      header: 'Nama',
      render: (r) => (
        <span className="font-semibold text-ink">
          {r.nama}
          {!r.aktif ? <span className="ml-2 text-[12px] text-ink-3">(nonaktif)</span> : null}
        </span>
      ),
    },
    { key: 'telepon', header: 'Telepon', mono: true, render: (r) => r.telepon ?? '—' },
    { key: 'alamat', header: 'Alamat', render: (r) => r.alamat ?? '—' },
    {
      key: 'masuk',
      header: 'Barang masuk',
      align: 'right',
      mono: true,
      width: '140px',
      render: (r) => r.jumlahMasuk,
    },
    {
      key: 'aksi',
      header: <span className="sr-only">Aksi</span>,
      align: 'right',
      width: '110px',
      render: (r) => (
        <Link
          href={`/supplier?ubah=${r.id}`}
          className="text-[13.5px] font-semibold text-ink hover:underline"
        >
          Ubah
        </Link>
      ),
    },
  ];

  const mode: 'tambah' | 'ubah' | null = sp.tambah ? 'tambah' : sp.ubah ? 'ubah' : null;
  const ubah = sp.ubah ? suppliers.find((s) => s.id === Number(sp.ubah)) : null;

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Master Data' }, { label: 'Supplier' }]}
        title="Supplier"
        subtitle="Daftar supplier barang masuk."
        right={
          <Link href="/supplier?tambah=1">
            <Button variant="primary" icon={<Plus size={16} strokeWidth={1.75} />}>
              Tambah supplier
            </Button>
          </Link>
        }
      />
      <div className="mt-2">
        <Table columns={columns} rows={rows} rowKey={(r) => r.id} empty="Belum ada supplier." />
      </div>

      {mode ? (
        <SupplierDrawer
          open
          mode={mode}
          supplier={
            ubah
              ? {
                  id: ubah.id,
                  nama: ubah.nama,
                  telepon: ubah.telepon,
                  alamat: ubah.alamat,
                  catatan: ubah.catatan,
                }
              : null
          }
        />
      ) : null}
    </>
  );
}
