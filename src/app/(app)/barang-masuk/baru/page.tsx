import { db } from '@/lib/db';
import { PageHeader } from '@/components/layout/PageHeader';
import { BarangMasukForm } from './BarangMasukForm';

export default async function BaruPage() {
  const [barang, supplier] = await Promise.all([
    db.barang.findMany({
      where: { aktif: true },
      orderBy: { kode: 'asc' },
      select: { id: true, kode: true, nama: true, satuan: true, hargaBeli: true },
    }),
    db.supplier.findMany({
      where: { aktif: true },
      orderBy: { nama: 'asc' },
      select: { id: true, nama: true },
    }),
  ]);

  return (
    <>
      <PageHeader
        crumbs={[
          { label: 'Transaksi' },
          { label: 'Barang Masuk', href: '/barang-masuk' },
          { label: 'Baru' },
        ]}
        title="Catat barang masuk"
        subtitle="Nomor transaksi dibuat otomatis saat disimpan."
      />
      <BarangMasukForm barang={barang} supplier={supplier} />
    </>
  );
}
