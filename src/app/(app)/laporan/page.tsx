import { db } from '@/lib/db';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';
import { angka, rupiah, satuanLabel, tanggal, tanggalLengkap } from '@/lib/format';
import { statusStok } from '@/lib/stokStatus';
import { PrintButton } from './PrintButton';

type Jenis = 'stok' | 'barang-masuk' | 'penjualan' | 'peramalan';

export default async function LaporanPage({
  searchParams,
}: {
  searchParams: Promise<{ jenis?: Jenis; dari?: string; sampai?: string; barang?: string }>;
}) {
  const sp = await searchParams;
  const jenis: Jenis = sp.jenis ?? 'stok';
  const dari = sp.dari;
  const sampai = sp.sampai;

  const [barangList] = await Promise.all([
    db.barang.findMany({ where: { aktif: true }, orderBy: { kode: 'asc' } }),
  ]);

  let isi: React.ReactNode = null;
  let judul = '';
  let periode = `Per ${tanggalLengkap(new Date())}`;

  if (jenis === 'stok') {
    judul = 'Laporan Stok';
    isi = (
      <table className="w-full text-[12.5px]">
        <thead>
          <tr className="border-b border-line">
            <th className="py-2 text-left">Kode</th>
            <th className="py-2 text-left">Nama</th>
            <th className="py-2 text-left">Satuan</th>
            <th className="py-2 text-right">Stok</th>
            <th className="py-2 text-right">Minimum</th>
            <th className="py-2 text-left">Status</th>
          </tr>
        </thead>
        <tbody>
          {barangList.map((b) => (
            <tr key={b.kode} className="border-b border-line-soft">
              <td className="num py-1.5">{b.kode}</td>
              <td className="py-1.5">{b.nama}</td>
              <td className="py-1.5">{satuanLabel(b.satuan)}</td>
              <td className="num py-1.5 text-right">{angka(b.stok)}</td>
              <td className="num py-1.5 text-right">{angka(b.stokMinimum)}</td>
              <td className="py-1.5">{statusStok(b.stok, b.stokMinimum)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  } else if (jenis === 'barang-masuk') {
    judul = 'Laporan Barang Masuk';
    const d = dari ? new Date(dari) : undefined;
    const s = sampai ? new Date(sampai) : undefined;
    periode = `${d ? tanggal(d) : '…'} – ${s ? tanggal(s) : '…'}`;
    const list = await db.barangMasuk.findMany({
      where: {
        ...(d || s
          ? { tanggal: { ...(d ? { gte: d } : {}), ...(s ? { lte: s } : {}) } }
          : {}),
        dibatalkan: false,
      },
      include: { supplier: true, items: true },
      orderBy: { tanggal: 'asc' },
    });
    isi = (
      <table className="w-full text-[12.5px]">
        <thead>
          <tr className="border-b border-line">
            <th className="py-2 text-left">Nomor</th>
            <th className="py-2 text-left">Tanggal</th>
            <th className="py-2 text-left">Supplier</th>
            <th className="py-2 text-right">Baris</th>
            <th className="py-2 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {list.map((bm) => {
            const total = bm.items.reduce((a, i) => a + i.jumlah * i.hargaBeli, 0);
            return (
              <tr key={bm.id} className="border-b border-line-soft">
                <td className="num py-1.5">{bm.nomor}</td>
                <td className="num py-1.5">{tanggal(bm.tanggal)}</td>
                <td className="py-1.5">{bm.supplier.nama}</td>
                <td className="num py-1.5 text-right">{bm.items.length}</td>
                <td className="num py-1.5 text-right">{rupiah(total)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  } else if (jenis === 'penjualan') {
    judul = 'Laporan Penjualan';
    const d = dari ? new Date(dari) : undefined;
    const s = sampai ? new Date(sampai) : undefined;
    periode = `${d ? tanggal(d) : '…'} – ${s ? tanggal(s) : '…'}`;
    const list = await db.rekapPenjualan.findMany({
      where: {
        ...(d || s
          ? { tanggal: { ...(d ? { gte: d } : {}), ...(s ? { lte: s } : {}) } }
          : {}),
      },
      include: { barang: true },
      orderBy: { tanggal: 'asc' },
    });
    isi = (
      <table className="w-full text-[12.5px]">
        <thead>
          <tr className="border-b border-line">
            <th className="py-2 text-left">Tanggal</th>
            <th className="py-2 text-left">Kode</th>
            <th className="py-2 text-left">Nama</th>
            <th className="py-2 text-right">Jumlah</th>
            <th className="py-2 text-right">Harga jual</th>
            <th className="py-2 text-right">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {list.map((r) => (
            <tr key={r.id} className="border-b border-line-soft">
              <td className="num py-1.5">{tanggal(r.tanggal)}</td>
              <td className="num py-1.5">{r.barang.kode}</td>
              <td className="py-1.5">{r.barang.nama}</td>
              <td className="num py-1.5 text-right">{angka(r.jumlah)}</td>
              <td className="num py-1.5 text-right">{rupiah(r.hargaJual)}</td>
              <td className="num py-1.5 text-right">{rupiah(r.jumlah * r.hargaJual)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  } else if (jenis === 'peramalan') {
    judul = 'Laporan Peramalan Penjualan';
    const barang = barangList.find((b) => b.kode === sp.barang) ?? barangList[0];
    periode = `Barang ${barang.kode} · ${barang.nama}`;
    const historis = await db.penjualanHistoris.findMany({
      where: { barangId: barang.id },
      orderBy: { periode: 'asc' },
    });
    isi = (
      <table className="w-full text-[12.5px]">
        <thead>
          <tr className="border-b border-line">
            <th className="py-2 text-left">Periode</th>
            <th className="py-2 text-right">Jumlah terjual</th>
          </tr>
        </thead>
        <tbody>
          {historis.map((h) => (
            <tr key={h.id} className="border-b border-line-soft">
              <td className="num py-1.5">{h.periode}</td>
              <td className="num py-1.5 text-right">{angka(h.jumlah)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Analisis' }, { label: 'Laporan' }]}
        title="Laporan"
        subtitle="Pilih jenis laporan dan periode di kiri, lalu cetak atau unduh PDF di kanan."
      />

      <div className="grid grid-cols-12 gap-6">
        <form action="/laporan" className="col-span-4 flex flex-col gap-3 rounded-card border border-line bg-surface p-4" data-noprint>
          <label className="text-[12px] font-semibold text-ink-2">Jenis</label>
          <Select name="jenis" defaultValue={jenis}>
            <option value="stok">Stok</option>
            <option value="barang-masuk">Barang Masuk</option>
            <option value="penjualan">Penjualan</option>
            <option value="peramalan">Peramalan</option>
          </Select>
          <label className="text-[12px] font-semibold text-ink-2">Dari</label>
          <Input type="date" name="dari" defaultValue={dari ?? ''} />
          <label className="text-[12px] font-semibold text-ink-2">Sampai</label>
          <Input type="date" name="sampai" defaultValue={sampai ?? ''} />
          <label className="text-[12px] font-semibold text-ink-2">Barang (untuk peramalan)</label>
          <Select name="barang" defaultValue={sp.barang ?? ''}>
            <option value="">—</option>
            {barangList.map((b) => (
              <option key={b.kode} value={b.kode}>
                {b.kode} · {b.nama}
              </option>
            ))}
          </Select>
          <div className="mt-2 flex gap-2">
            <Button type="submit" variant="primary" className="flex-1">
              Tampilkan
            </Button>
            <PrintButton />
          </div>
        </form>

        <div className="col-span-8">
          <article className="mx-auto w-[794px] rounded-card border border-line bg-surface p-10 shadow-sm print:border-0 print:shadow-none print:p-0 print:w-full">
            <header className="flex items-start justify-between border-b border-line pb-4">
              <div>
                <p className="font-mono text-[14px] font-bold">TOKO SEJAHTERA BESI</p>
                <p className="text-[11.5px] text-ink-2">
                  Jl. Raya Banjarsari No. 134, Kab. Ciamis · sejak 1983
                </p>
              </div>
              <div className="text-right text-[11.5px] text-ink-2">
                Dicetak {tanggalLengkap(new Date())}
              </div>
            </header>
            <h2 className="mt-5 text-[18px] font-bold">{judul}</h2>
            <p className="text-[12px] text-ink-2">{periode}</p>
            <div className="mt-4">{isi}</div>
          </article>
        </div>
      </div>
    </>
  );
}
