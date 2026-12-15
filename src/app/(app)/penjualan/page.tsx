import Link from 'next/link';
import { db } from '@/lib/db';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Column, Table } from '@/components/ui/Table';
import { Input } from '@/components/ui/Field';
import { angka, rupiah, tanggal } from '@/lib/format';

type Row = {
  tanggal: string;
  jumlahBarang: number;
  totalUnit: number;
  totalRp: number;
};

export default async function PenjualanIndex({
  searchParams,
}: {
  searchParams: Promise<{ dari?: string; sampai?: string }>;
}) {
  const sp = await searchParams;
  const dari = sp.dari ? new Date(sp.dari) : undefined;
  const sampai = sp.sampai ? new Date(sp.sampai) : undefined;
  const items = await db.rekapPenjualan.findMany({
    where: {
      ...(dari || sampai
        ? {
            tanggal: {
              ...(dari ? { gte: dari } : {}),
              ...(sampai ? { lte: sampai } : {}),
            },
          }
        : {}),
    },
    orderBy: [{ tanggal: 'desc' }, { id: 'desc' }],
  });

  const perTgl = new Map<string, Row>();
  for (const r of items) {
    const key = r.tanggal.toISOString();
    const row = perTgl.get(key) ?? { tanggal: key, jumlahBarang: 0, totalUnit: 0, totalRp: 0 };
    row.jumlahBarang += 1;
    row.totalUnit += r.jumlah;
    row.totalRp += r.jumlah * r.hargaJual;
    perTgl.set(key, row);
  }
  const rows = Array.from(perTgl.values());

  const columns: Column<Row>[] = [
    {
      key: 'tgl',
      header: 'Tanggal',
      render: (r) => (
        <Link
          href={`/penjualan/${r.tanggal.slice(0, 10)}`}
          className="font-semibold text-ink hover:underline"
        >
          {tanggal(r.tanggal)}
        </Link>
      ),
    },
    { key: 'brg', header: 'Barang', align: 'right', mono: true, render: (r) => r.jumlahBarang },
    { key: 'unit', header: 'Unit', align: 'right', mono: true, render: (r) => angka(r.totalUnit) },
    { key: 'rp', header: 'Nilai', align: 'right', mono: true, render: (r) => rupiah(r.totalRp) },
  ];

  const hariIni = new Date().toISOString().slice(0, 10);

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Transaksi' }, { label: 'Rekap Penjualan' }]}
        title="Rekap Penjualan"
        subtitle="Catat penjualan per hari berdasarkan nota."
        right={
          <Link href={`/penjualan/${hariIni}`}>
            <Button variant="primary">Isi rekap hari ini</Button>
          </Link>
        }
      />

      <form action="/penjualan" className="mb-4 flex items-end gap-3">
        <div>
          <label className="text-[12px] font-semibold text-ink-2">Dari</label>
          <Input type="date" name="dari" defaultValue={sp.dari} className="w-[180px]" />
        </div>
        <div>
          <label className="text-[12px] font-semibold text-ink-2">Sampai</label>
          <Input type="date" name="sampai" defaultValue={sp.sampai} className="w-[180px]" />
        </div>
        <Button type="submit" variant="secondary">
          Terapkan
        </Button>
      </form>

      <Table columns={columns} rows={rows} rowKey={(r) => r.tanggal} empty="Belum ada rekap." />
    </>
  );
}
