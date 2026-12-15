// Single Moving Average — spesifikasi: docs/SMA.md
// Fungsi di sini MURNI: tanpa Prisma, tanpa tanggal sistem.

export type Orde = 3 | 5;
export type Kriteria = 'Sangat baik' | 'Baik' | 'Cukup' | 'Buruk';

export type SmaRow = {
  periode: string;
  aktual: number;
  ramalan: number | null;
  absErr: number | null;
  sqErr: number | null;
  pctErr: number | null;
};

export type SmaOk = {
  ok: true;
  n: Orde;
  rows: SmaRow[];
  mad: number;
  mse: number;
  mape: number; // dalam persen
  next: number;
  nextRounded: number;
  kriteria: Kriteria;
  periodeDilewatiMape: string[];
};

export type SmaErr = { ok: false; n: Orde; reason: string };

export type SmaResult = SmaOk | SmaErr;

export function lewis(mape: number): Kriteria {
  if (mape < 10) return 'Sangat baik';
  if (mape < 20) return 'Baik';
  if (mape < 50) return 'Cukup';
  return 'Buruk';
}

export function sma(series: { periode: string; jumlah: number }[], n: Orde): SmaResult {
  const N = series.length;
  if (N < n + 1) {
    return { ok: false, n, reason: `Butuh minimal ${n + 1} bulan data` };
  }

  const rows: SmaRow[] = series.map((p) => ({
    periode: p.periode,
    aktual: p.jumlah,
    ramalan: null,
    absErr: null,
    sqErr: null,
    pctErr: null,
  }));

  let sumAbs = 0;
  let sumSq = 0;
  let sumPct = 0;
  let kMape = 0;
  const dilewati: string[] = [];

  for (let t = n; t < N; t++) {
    let total = 0;
    for (let j = t - n; j < t; j++) total += series[j].jumlah;
    const ramalan = total / n;
    const aktual = series[t].jumlah;
    const err = aktual - ramalan;
    const absErr = Math.abs(err);
    const sqErr = err * err;
    rows[t].ramalan = ramalan;
    rows[t].absErr = absErr;
    rows[t].sqErr = sqErr;
    sumAbs += absErr;
    sumSq += sqErr;
    if (aktual === 0) {
      dilewati.push(series[t].periode);
      rows[t].pctErr = null;
    } else {
      const pct = absErr / aktual;
      rows[t].pctErr = pct;
      sumPct += pct;
      kMape++;
    }
  }

  const k = N - n;
  const mad = sumAbs / k;
  const mse = sumSq / k;
  const mape = kMape === 0 ? 0 : (sumPct / kMape) * 100;

  let totalAkhir = 0;
  for (let i = N - n; i < N; i++) totalAkhir += series[i].jumlah;
  const next = totalAkhir / n;

  return {
    ok: true,
    n,
    rows,
    mad,
    mse,
    mape,
    next,
    nextRounded: Math.ceil(next),
    kriteria: lewis(mape),
    periodeDilewatiMape: dilewati,
  };
}

export function bestOrder(a: SmaResult, b: SmaResult): Orde | null {
  if (!a.ok && !b.ok) return null;
  if (!a.ok) return b.ok ? b.n : null;
  if (!b.ok) return a.n;
  if (a.mape < b.mape) return a.n;
  if (b.mape < a.mape) return b.n;
  if (a.mad < b.mad) return a.n;
  if (b.mad < a.mad) return b.n;
  return 3;
}
