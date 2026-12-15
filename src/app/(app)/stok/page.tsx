import Link from 'next/link';
import { db } from '@/lib/db';
import { PageHeader } from '@/components/layout/PageHeader';
import { Column, Table } from '@/components/ui/Table';
import { StockMeter } from '@/components/ui/StockMeter';
import { satuanLabel, tanggal } from '@/lib/format';

type Row = {
  kode: string;
  nama: string;
  satuan: string;
  stok: number;
  stokMinimum: number;
  mutasiTerakhir: string | null;
};

export default async function StokPage() {
  const barangs = await db.barang.findMany({
    where: { aktif: true },
    orderBy: { kode: 'asc' },
    include: {
      mutasi: {
        orderBy: [{ tanggal: 'desc' }, { id: 'desc' }],
        take: 1,
        select: { tanggal: true },
      },
    },
  });

  const rows: Row[] = barangs.map((b) => ({
    kode: b.kode,
    nama: b.nama,
    satuan: b.satuan,
    stok: b.stok,
    stokMinimum: b.stokMinimum,
    mutasiTerakhir: b.mutasi[0]?.tanggal.toISOString() ?? null,
  }));

  const columns: Column<Row>[] = [
    {
      key: 'kode',
      header: 'Kode',
      mono: true,
      width: '110px',
      render: (r) => (
        <Link href={`/stok/${r.kode}`} className="font-semibold text-ink hover:underline">
          {r.kode}
        </Link>
      ),
    },
    {
      key: 'nama',
      header: 'Nama',
      render: (r) => <span className="font-semibold text-ink">{r.nama}</span>,
    },
    { key: 'sat', header: 'Satuan', render: (r) => satuanLabel(r.satuan) },
    {
      key: 'status',
      header: 'Status stok',
      render: (r) => (
        <StockMeter stok={r.stok} minimum={r.stokMinimum} satuan={satuanLabel(r.satuan)} />
      ),
    },
    {
      key: 'mut',
      header: 'Mutasi terakhir',
      mono: true,
      render: (r) => (r.mutasiTerakhir ? tanggal(r.mutasiTerakhir) : '—'),
    },
  ];

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Analisis' }, { label: 'Stok Barang' }]}
        title="Stok Barang"
        subtitle="Klik kode untuk melihat riwayat mutasi dan melakukan penyesuaian."
      />
      <Table columns={columns} rows={rows} rowKey={(r) => r.kode} empty="Belum ada barang." />
    </>
  );
}
