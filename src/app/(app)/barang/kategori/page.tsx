import { db } from '@/lib/db';
import { PageHeader } from '@/components/layout/PageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { KategoriPanel, type KategoriRow } from './KategoriPanel';

export default async function KategoriPage() {
  const [kategori, totalBarang] = await Promise.all([
    db.kategori.findMany({
      include: {
        barang: { where: { aktif: true }, select: { nama: true } },
      },
      orderBy: { nama: 'asc' },
    }),
    db.barang.count({ where: { aktif: true } }),
  ]);

  const rows: KategoriRow[] = kategori.map((k) => ({
    id: k.id,
    nama: k.nama,
    keterangan: k.keterangan,
    jumlahBarang: k.barang.length,
    contoh: k.barang.slice(0, 3).map((b) => b.nama).join(', '),
  }));

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Master Data' }, { label: 'Data Barang', href: '/barang' }, { label: 'Kategori' }]}
        title="Data Barang"
        subtitle="Kelola kelompok barang."
      />
      <Tabs
        tabs={[
          { label: 'Barang', href: '/barang', count: totalBarang },
          { label: 'Kategori', href: '/barang/kategori', count: kategori.length, active: true },
        ]}
      />
      <KategoriPanel rows={rows} />
    </>
  );
}
