import { db } from '@/lib/db';

export type MonthValue = { periode: string; jumlah: number };

function toYearMonth(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export async function deretBulanan(barangId: number): Promise<MonthValue[]> {
  const [historis, rekap] = await Promise.all([
    db.penjualanHistoris.findMany({
      where: { barangId },
      orderBy: { periode: 'asc' },
    }),
    db.rekapPenjualan.findMany({
      where: { barangId },
      orderBy: { tanggal: 'asc' },
    }),
  ]);

  const map = new Map<string, number>();
  for (const h of historis) map.set(h.periode, h.jumlah);
  // RekapPenjualan diprioritaskan — tumpuk per bulan
  const rekapPerBulan = new Map<string, number>();
  for (const r of rekap) {
    const p = toYearMonth(r.tanggal);
    rekapPerBulan.set(p, (rekapPerBulan.get(p) ?? 0) + r.jumlah);
  }

  const now = new Date();
  const bulanIni = toYearMonth(now);

  for (const [p, j] of rekapPerBulan) {
    if (p === bulanIni) continue; // bulan berjalan tidak dihitung
    map.set(p, j);
  }
  if (map.size === 0) return [];

  // isi 0 untuk bulan kosong antara min..max (kecuali bulan ini)
  const sorted = Array.from(map.keys()).sort();
  const [awal] = sorted;
  const akhir = sorted[sorted.length - 1];

  const out: MonthValue[] = [];
  const [y1, m1] = awal.split('-').map(Number);
  const [y2, m2] = akhir.split('-').map(Number);
  let y = y1;
  let m = m1;
  while (y < y2 || (y === y2 && m <= m2)) {
    const p = `${y}-${String(m).padStart(2, '0')}`;
    if (p !== bulanIni) {
      out.push({ periode: p, jumlah: map.get(p) ?? 0 });
    }
    m++;
    if (m > 12) {
      y++;
      m = 1;
    }
  }
  return out;
}
