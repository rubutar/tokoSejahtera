import Link from 'next/link';
import { Plus } from 'lucide-react';
import { db } from '@/lib/db';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Field';
import { Toolbar } from '@/components/ui/Toolbar';
import { Input } from '@/components/ui/Field';
import { BarangMasukList, type BMRow } from './BarangMasukList';

type Search = { dari?: string; sampai?: string; supplier?: string };

export default async function BarangMasukPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const sp = await searchParams;
  const dari = sp.dari ? new Date(sp.dari) : undefined;
  const sampai = sp.sampai ? new Date(sp.sampai) : undefined;
  const supplierId = sp.supplier ? Number(sp.supplier) : undefined;

  const [list, supplier] = await Promise.all([
    db.barangMasuk.findMany({
      where: {
        ...(supplierId ? { supplierId } : {}),
        ...(dari || sampai
          ? {
              tanggal: {
                ...(dari ? { gte: dari } : {}),
                ...(sampai ? { lte: sampai } : {}),
              },
            }
          : {}),
      },
      include: {
        supplier: true,
        items: true,
      },
      orderBy: [{ tanggal: 'desc' }, { id: 'desc' }],
    }),
    db.supplier.findMany({ orderBy: { nama: 'asc' } }),
  ]);

  const rows: BMRow[] = list.map((bm) => {
    const total = bm.items.reduce((s, it) => s + it.jumlah * it.hargaBeli, 0);
    const umurJam = (Date.now() - bm.createdAt.getTime()) / 3600_000;
    return {
      id: bm.id,
      nomor: bm.nomor,
      tanggal: bm.tanggal.toISOString(),
      supplier: bm.supplier.nama,
      jumlahBaris: bm.items.length,
      total,
      dibatalkan: bm.dibatalkan,
      bisaBatal: !bm.dibatalkan && umurJam < 24,
    };
  });

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Transaksi' }, { label: 'Barang Masuk' }]}
        title="Barang Masuk"
        subtitle="Riwayat pemasukan barang dari supplier."
        right={
          <Link href="/barang-masuk/baru">
            <Button variant="primary" icon={<Plus size={16} strokeWidth={1.75} />}>
              Catat barang masuk
            </Button>
          </Link>
        }
      />

      <form action="/barang-masuk" className="mb-4">
        <Toolbar>
          <div>
            <label className="text-[12px] font-semibold text-ink-2">Dari</label>
            <Input type="date" name="dari" defaultValue={sp.dari} className="w-[180px]" />
          </div>
          <div>
            <label className="text-[12px] font-semibold text-ink-2">Sampai</label>
            <Input type="date" name="sampai" defaultValue={sp.sampai} className="w-[180px]" />
          </div>
          <div>
            <label className="text-[12px] font-semibold text-ink-2">Supplier</label>
            <Select name="supplier" defaultValue={sp.supplier ?? ''} className="w-[220px]">
              <option value="">Semua</option>
              {supplier.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama}
                </option>
              ))}
            </Select>
          </div>
          <Button type="submit" variant="secondary" className="self-end">
            Terapkan
          </Button>
        </Toolbar>
      </form>

      <BarangMasukList rows={rows} />
    </>
  );
}
