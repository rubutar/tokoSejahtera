import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { PageHeader } from '@/components/layout/PageHeader';
import { Column, Table } from '@/components/ui/Table';
import { StockMeter } from '@/components/ui/StockMeter';
import { angka, satuanLabel, tanggal } from '@/lib/format';
import { PenyesuaianForm } from './PenyesuaianForm';

const LABEL_JENIS: Record<string, string> = {
  SALDO_AWAL: 'Saldo awal',
  MASUK: 'Masuk',
  KELUAR: 'Keluar',
  PENYESUAIAN: 'Penyesuaian',
  BATAL_MASUK: 'Batal masuk',
};

export default async function StokDetailPage({ params }: { params: Promise<{ kode: string }> }) {
  const { kode } = await params;
  const barang = await db.barang.findUnique({
    where: { kode },
    include: {
      kategori: true,
      mutasi: { orderBy: [{ tanggal: 'desc' }, { id: 'desc' }], take: 100 },
    },
  });
  if (!barang) notFound();

  const rows = barang.mutasi.map((m) => ({
    id: m.id,
    tanggal: m.tanggal.toISOString(),
    jenis: m.jenis,
    jumlah: m.jumlah,
    stokSesudah: m.stokSesudah,
    referensi: m.referensi,
  }));

  const columns: Column<(typeof rows)[number]>[] = [
    { key: 't', header: 'Tanggal', mono: true, render: (r) => tanggal(r.tanggal) },
    { key: 'j', header: 'Jenis', render: (r) => LABEL_JENIS[r.jenis] ?? r.jenis },
    {
      key: 'ju',
      header: 'Jumlah',
      align: 'right',
      mono: true,
      render: (r) => (r.jumlah > 0 ? `+${r.jumlah}` : r.jumlah),
    },
    {
      key: 's',
      header: 'Stok sesudah',
      align: 'right',
      mono: true,
      render: (r) => r.stokSesudah,
    },
    { key: 'r', header: 'Referensi', render: (r) => r.referensi ?? '—' },
  ];

  return (
    <>
      <PageHeader
        crumbs={[
          { label: 'Analisis' },
          { label: 'Stok Barang', href: '/stok' },
          { label: barang.kode },
        ]}
        title={barang.nama}
        subtitle={`${barang.kode} · ${barang.kategori.nama}`}
      />

      <div className="mb-5 flex items-center gap-6 rounded-card border border-line bg-surface p-5">
        <div>
          <p className="text-[12px] font-semibold text-ink-2">Stok saat ini</p>
          <p className="num mt-1 text-[22px] font-bold">
            {angka(barang.stok)} {satuanLabel(barang.satuan)}
          </p>
        </div>
        <StockMeter stok={barang.stok} minimum={barang.stokMinimum} satuan={satuanLabel(barang.satuan)} />
      </div>

      <div className="mb-6">
        <PenyesuaianForm kode={barang.kode} />
      </div>

      <h2 className="mb-2 text-[16px] font-bold text-ink">Riwayat mutasi</h2>
      <Table columns={columns} rows={rows} rowKey={(r) => r.id} empty="Belum ada mutasi." />
    </>
  );
}
