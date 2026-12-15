import { db } from '@/lib/db';
import { PageHeader } from '@/components/layout/PageHeader';
import { tanggal } from '@/lib/format';
import { RekapForm } from './RekapForm';

export default async function RekapTanggalPage({
  params,
}: {
  params: Promise<{ tanggal: string }>;
}) {
  const { tanggal: t } = await params;
  const hari = new Date(t + 'T00:00:00Z');
  const [barangList, rekapList] = await Promise.all([
    db.barang.findMany({
      where: { aktif: true },
      orderBy: { kode: 'asc' },
    }),
    db.rekapPenjualan.findMany({ where: { tanggal: hari } }),
  ]);
  const map = new Map(rekapList.map((r) => [r.barangId, r.jumlah]));
  const barang = barangList.map((b) => ({
    id: b.id,
    kode: b.kode,
    nama: b.nama,
    satuan: b.satuan,
    stok: b.stok,
    hargaJual: b.hargaJual,
    jumlahLama: map.get(b.id) ?? 0,
  }));

  return (
    <>
      <PageHeader
        crumbs={[
          { label: 'Transaksi' },
          { label: 'Rekap Penjualan', href: '/penjualan' },
          { label: tanggal(hari) },
        ]}
        title={`Rekap ${tanggal(hari)}`}
        subtitle="Isi jumlah terjual per barang. Kosongkan baris yang tidak terjual."
      />
      <RekapForm tanggal={t} barang={barang} />
    </>
  );
}
