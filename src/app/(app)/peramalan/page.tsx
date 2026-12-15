import Link from 'next/link';
import { db } from '@/lib/db';
import { PageHeader } from '@/components/layout/PageHeader';
import { Select } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { StatTile } from '@/components/ui/StatTile';
import { Banner } from '@/components/ui/Banner';
import { Column, Table } from '@/components/ui/Table';
import { deretBulanan } from '@/lib/forecast/series';
import { bestOrder, sma, type SmaResult } from '@/lib/forecast/sma';
import { angka, bulanDariPeriode, persen, satuanLabel } from '@/lib/format';
import { ForecastChart } from './ForecastChart';

function fmt2(n: number) {
  return angka(Math.round(n * 100) / 100);
}

type Row = {
  periode: string;
  aktual: number;
  n3: number | null;
  n5: number | null;
  e3: number | null;
  e5: number | null;
};

export default async function PeramalanPage({
  searchParams,
}: {
  searchParams: Promise<{ barang?: string }>;
}) {
  const sp = await searchParams;
  const barangs = await db.barang.findMany({
    where: { aktif: true },
    orderBy: { kode: 'asc' },
  });

  const kodePilih = sp.barang ?? barangs[0]?.kode;
  const barang = barangs.find((b) => b.kode === kodePilih) ?? null;

  let r3: SmaResult | null = null;
  let r5: SmaResult | null = null;
  let series: { periode: string; jumlah: number }[] = [];
  if (barang) {
    series = await deretBulanan(barang.id);
    if (series.length) {
      r3 = sma(series, 3);
      r5 = sma(series, 5);
    }
  }

  const terbaik = r3 && r5 ? bestOrder(r3, r5) : null;

  const rows: Row[] = series.map((p, i) => ({
    periode: p.periode,
    aktual: p.jumlah,
    n3: r3?.ok ? r3.rows[i].ramalan : null,
    n5: r5?.ok ? r5.rows[i].ramalan : null,
    e3: r3?.ok ? r3.rows[i].absErr : null,
    e5: r5?.ok ? r5.rows[i].absErr : null,
  }));

  const chartData = rows.map((r) => ({
    periode: r.periode.slice(2),
    aktual: r.aktual,
    n3: r.n3,
    n5: r.n5,
  }));

  const columns: Column<Row>[] = [
    { key: 'p', header: 'Periode', mono: true, render: (r) => r.periode },
    { key: 'a', header: 'Aktual', align: 'right', mono: true, render: (r) => angka(r.aktual) },
    {
      key: 'n3',
      header: 'Ramalan n = 3',
      align: 'right',
      mono: true,
      render: (r) => (r.n3 == null ? '—' : fmt2(r.n3)),
    },
    {
      key: 'n5',
      header: 'Ramalan n = 5',
      align: 'right',
      mono: true,
      render: (r) => (r.n5 == null ? '—' : fmt2(r.n5)),
    },
    {
      key: 'e3',
      header: '|e| n = 3',
      align: 'right',
      mono: true,
      render: (r) => (r.e3 == null ? '—' : fmt2(r.e3)),
    },
    {
      key: 'e5',
      header: '|e| n = 5',
      align: 'right',
      mono: true,
      render: (r) => (r.e5 == null ? '—' : fmt2(r.e5)),
    },
  ];

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Analisis' }, { label: 'Peramalan' }]}
        title="Peramalan Penjualan"
        subtitle="Single Moving Average orde n = 3 dan n = 5."
      />

      <form action="/peramalan" className="mb-6 flex items-end gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="p-barang" className="text-[13px] font-semibold text-ink">
            Pilih barang
          </label>
          <Select
            id="p-barang"
            name="barang"
            defaultValue={kodePilih}
            className="w-[320px]"
          >
            {barangs.map((b) => (
              <option key={b.kode} value={b.kode}>
                {b.kode} · {b.nama}
              </option>
            ))}
          </Select>
        </div>
        <Button type="submit" variant="secondary">
          Tampilkan
        </Button>
      </form>

      {!barang ? (
        <Banner title="Tidak ada barang aktif" />
      ) : series.length === 0 ? (
        <Banner title="Belum ada data penjualan untuk barang ini." />
      ) : (
        <>
          {r3 && !r3.ok ? (
            <div className="mb-4">
              <Banner title={`n = 3: ${r3.reason}`} />
            </div>
          ) : null}
          {r5 && !r5.ok ? (
            <div className="mb-4">
              <Banner title={`n = 5: ${r5.reason}`} />
            </div>
          ) : null}

          <div className="rounded-card border border-line bg-surface p-5">
            <ForecastChart data={chartData} />
          </div>

          <div className="mt-5 grid grid-cols-4 gap-4">
            <StatTile
              label="MAD n = 3"
              value={r3?.ok ? fmt2(r3.mad) : '—'}
              hint={r3?.ok ? `MSE ${fmt2(r3.mse)}` : undefined}
            />
            <StatTile
              label="MAPE n = 3"
              value={r3?.ok ? persen(r3.mape) : '—'}
              hint={r3?.ok ? r3.kriteria : undefined}
            />
            <StatTile
              label="MAD n = 5"
              value={r5?.ok ? fmt2(r5.mad) : '—'}
              hint={r5?.ok ? `MSE ${fmt2(r5.mse)}` : undefined}
            />
            <StatTile
              label="MAPE n = 5"
              value={r5?.ok ? persen(r5.mape) : '—'}
              hint={r5?.ok ? r5.kriteria : undefined}
            />
          </div>

          {terbaik && (r3?.ok || r5?.ok) ? (
            <div className="mt-5 rounded-card border border-line bg-surface p-5">
              <p className="text-[12px] font-semibold text-ink-2">Ramalan bulan berikutnya</p>
              <p className="num mt-2 text-[28px] font-bold text-ink">
                {angka(terbaik === 3 ? r3!.ok ? r3!.nextRounded : 0 : r5!.ok ? r5!.nextRounded : 0)}{' '}
                {satuanLabel(barang.satuan)}
              </p>
              <p className="mt-1 text-[13px] text-ink-2">
                Orde terbaik <span className="font-semibold">n = {terbaik}</span>. Stok saat ini{' '}
                <span className="num">{angka(barang.stok)}</span> {satuanLabel(barang.satuan)}.
              </p>
              <p className="mt-1 text-[12.5px] text-ink-3">
                Periode berikutnya:{' '}
                {bulanDariPeriode(
                  (() => {
                    const last = series[series.length - 1].periode.split('-').map(Number);
                    let y = last[0];
                    let m = last[1] + 1;
                    if (m > 12) {
                      m = 1;
                      y++;
                    }
                    return `${y}-${String(m).padStart(2, '0')}`;
                  })(),
                )}
              </p>
            </div>
          ) : null}

          <div className="mt-6">
            <Table columns={columns} rows={rows} rowKey={(r) => r.periode} />
          </div>
        </>
      )}
    </>
  );
}
