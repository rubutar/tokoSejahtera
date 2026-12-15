import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { sma, bestOrder, lewis } from '../src/lib/forecast/sma';

function loadSeries(kode: string): { periode: string; jumlah: number }[] {
  const file = path.resolve(__dirname, '../prisma/seed-data/penjualan_bulanan.csv');
  const lines = fs.readFileSync(file, 'utf8').trim().split(/\r?\n/).slice(1);
  return lines
    .map((l) => l.split(','))
    .filter((c) => c[0] === kode)
    .map((c) => ({ periode: c[3], jumlah: Number(c[4]) }));
}

const round2 = (n: number) => Math.round(n * 100) / 100;

describe('sma — vektor sederhana', () => {
  it('X = [10, 20, 30, 40], n = 3', () => {
    const r = sma(
      [
        { periode: '2024-01', jumlah: 10 },
        { periode: '2024-02', jumlah: 20 },
        { periode: '2024-03', jumlah: 30 },
        { periode: '2024-04', jumlah: 40 },
      ],
      3,
    );
    if (!r.ok) throw new Error('harus ok');
    expect(r.rows[3].ramalan).toBe(20);
    expect(r.rows[3].absErr).toBe(20);
    expect(r.mad).toBe(20);
    expect(r.mse).toBe(400);
    expect(r.mape).toBeCloseTo(50, 10);
    expect(r.next).toBe(30);
    expect(r.nextRounded).toBe(30);
    expect(r.kriteria).toBe('Buruk');
  });

  it('kurang dari n+1 → gagal', () => {
    const r = sma([{ periode: '2024-01', jumlah: 1 }], 3);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toBe('Butuh minimal 4 bulan data');
  });
});

describe('lewis', () => {
  it.each([
    [5, 'Sangat baik'],
    [9.99, 'Sangat baik'],
    [10, 'Baik'],
    [19.99, 'Baik'],
    [20, 'Cukup'],
    [49.99, 'Cukup'],
    [50, 'Buruk'],
    [100, 'Buruk'],
  ])('mape %s → %s', (m, k) => {
    expect(lewis(m as number)).toBe(k);
  });
});

const EXPECTED = [
  { kode: 'BRG-001', n3: { mad: 186.05, mse: 51969.34, mape: 9.93, next: 1958, k: 'Sangat baik' },
    n5: { mad: 187.01, mse: 56742.50, mape: 10.02, next: 1849, k: 'Baik' }, best: 3 },
  { kode: 'BRG-002', n3: { mad: 32.63, mse: 1830.99, mape: 10.10, next: 349, k: 'Baik' },
    n5: { mad: 32.66, mse: 1845.65, mape: 10.16, next: 326, k: 'Baik' }, best: 3 },
  { kode: 'BRG-003', n3: { mad: 68.48, mse: 7212.75, mape: 8.98, next: 750, k: 'Sangat baik' },
    n5: { mad: 73.08, mse: 7478.21, mape: 9.65, next: 747, k: 'Sangat baik' }, best: 3 },
  { kode: 'BRG-004', n3: { mad: 96.63, mse: 15841.46, mape: 17.46, next: 635, k: 'Baik' },
    n5: { mad: 83.63, mse: 13300.64, mape: 15.06, next: 657, k: 'Baik' }, best: 5 },
  { kode: 'BRG-005', n3: { mad: 52.41, mse: 4495.20, mape: 14.61, next: 378, k: 'Baik' },
    n5: { mad: 50.44, mse: 4441.95, mape: 13.75, next: 404, k: 'Baik' }, best: 5 },
] as const;

describe('sma — vektor dari SMA.md §5', () => {
  for (const row of EXPECTED) {
    it(`${row.kode}`, () => {
      const series = loadSeries(row.kode);
      expect(series).toHaveLength(24);
      const r3 = sma(series, 3);
      const r5 = sma(series, 5);
      if (!r3.ok || !r5.ok) throw new Error('gagal');

      expect(round2(r3.mad)).toBeCloseTo(row.n3.mad, 1);
      expect(round2(r3.mse)).toBeCloseTo(row.n3.mse, 0);
      expect(round2(r3.mape)).toBeCloseTo(row.n3.mape, 1);
      expect(r3.nextRounded).toBe(row.n3.next);
      expect(r3.kriteria).toBe(row.n3.k);

      expect(round2(r5.mad)).toBeCloseTo(row.n5.mad, 1);
      expect(round2(r5.mse)).toBeCloseTo(row.n5.mse, 0);
      expect(round2(r5.mape)).toBeCloseTo(row.n5.mape, 1);
      expect(r5.nextRounded).toBe(row.n5.next);
      expect(r5.kriteria).toBe(row.n5.k);

      expect(bestOrder(r3, r5)).toBe(row.best);
    });
  }
});
