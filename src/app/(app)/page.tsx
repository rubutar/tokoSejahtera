import Link from 'next/link';
import { db } from '@/lib/db';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatTile } from '@/components/ui/StatTile';
import { StockMeter } from '@/components/ui/StockMeter';
import { statusStok } from '@/lib/stokStatus';
import { angka, bulanDariPeriode, rupiah, satuanLabel } from '@/lib/format';
import { RingkasanChart } from './RingkasanChart';

function awalBulanIni(): Date {
  const n = new Date();
  return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), 1));
}

export default async function RingkasanPage() {
  const batasBulan = awalBulanIni();

  const [barangs, rekap, masuk] = await Promise.all([
    db.barang.findMany({ where: { aktif: true }, orderBy: { kode: 'asc' } }),
    db.rekapPenjualan.findMany({ where: { tanggal: { gte: batasBulan } } }),
    db.barangMasuk.findMany({
      where: { tanggal: { gte: batasBulan }, dibatalkan: false },
      include: { items: true },
    }),
  ]);

  const perluPesan = barangs.filter(
    (b) => statusStok(b.stok, b.stokMinimum) !== 'Aman',
  ).length;

  const penjualanUnit = rekap.reduce((a, r) => a + r.jumlah, 0);
  const penjualanRp = rekap.reduce((a, r) => a + r.jumlah * r.hargaJual, 0);

  const barangMasukUnit = masuk.reduce(
    (a, m) => a + m.items.reduce((s, i) => s + i.jumlah, 0),
    0,
  );

  const stokTerendah = [...barangs]
    .map((b) => ({ ...b, rasio: b.stokMinimum === 0 ? 99 : b.stok / b.stokMinimum }))
    .sort((a, b) => a.rasio - b.rasio)
    .slice(0, 5);

  // chart: 6 bulan terakhir untuk 5 barang utama (BRG-001..005)
  const kodeUtama = ['BRG-001', 'BRG-002', 'BRG-003', 'BRG-004', 'BRG-005'];
  const barangUtama = barangs.filter((b) => kodeUtama.includes(b.kode));
  const historisUtama = await db.penjualanHistoris.findMany({
    where: { barangId: { in: barangUtama.map((b) => b.id) } },
    orderBy: { periode: 'asc' },
  });
  const perPeriode = new Map<string, Record<string, number>>();
  for (const h of historisUtama) {
    const nm = barangUtama.find((b) => b.id === h.barangId)?.nama;
    if (!nm) continue;
    const row = perPeriode.get(h.periode) ?? {};
    row[nm] = h.jumlah;
    perPeriode.set(h.periode, row);
  }
  const semuaPeriode = Array.from(perPeriode.keys()).sort();
  const enamTerakhir = semuaPeriode.slice(-6);
  const chartData = enamTerakhir.map((p) => ({
    periode: bulanDariPeriode(p).slice(0, 3) + ' ' + p.slice(2, 4),
    ...perPeriode.get(p),
  }));

  return (
    <>
      <PageHeader
        title="Ringkasan"
        subtitle={perluPesan > 0 ? `${perluPesan} perlu dipesan ulang` : 'Semua stok aman'}
        subtitleTone={perluPesan > 0 ? 'warn' : 'default'}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Jumlah barang" value={angka(barangs.length)} hint="Aktif" />
        <StatTile
          label="Perlu dipesan ulang"
          value={angka(perluPesan)}
          hint="Menipis + Habis"
          tone={perluPesan > 0 ? 'warn' : 'default'}
        />
        <StatTile
          label="Penjualan bulan ini"
          value={rupiah(penjualanRp)}
          hint={`${angka(penjualanUnit)} unit`}
        />
        <StatTile label="Barang masuk bulan ini" value={angka(barangMasukUnit)} hint="Total unit" />
      </div>

      <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-card border border-line bg-surface p-5 xl:col-span-5">
          <h2 className="text-[16px] font-bold text-ink">Stok terendah</h2>
          <p className="mt-0.5 text-[12.5px] text-ink-2">
            Rasio stok terhadap minimum, 5 teratas.
          </p>
          <ul className="mt-4 flex flex-col gap-3">
            {stokTerendah.map((b) => (
              <li key={b.kode} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <div>
                  <Link
                    href={`/stok/${b.kode}`}
                    className="font-semibold text-ink hover:underline"
                  >
                    {b.nama}
                  </Link>
                  <p className="text-[12.5px] text-ink-3">
                    {b.kode} · {satuanLabel(b.satuan)}
                  </p>
                </div>
                <StockMeter
                  stok={b.stok}
                  minimum={b.stokMinimum}
                  satuan={satuanLabel(b.satuan)}
                />
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-card border border-line bg-surface p-5 xl:col-span-7">
          <h2 className="text-[16px] font-bold text-ink">Penjualan 6 bulan terakhir</h2>
          <p className="mt-0.5 text-[12.5px] text-ink-2">
            Data historis untuk 5 barang utama.
          </p>
          <RingkasanChart data={chartData} seriesNames={barangUtama.map((b) => b.nama)} />
        </div>
      </section>
    </>
  );
}
