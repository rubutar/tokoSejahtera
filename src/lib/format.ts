const LOCALE = 'id-ID';
const TZ = 'Asia/Jakarta';

const rupiahFmt = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const numberFmt = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });

const dateFmt = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: TZ,
});

const dateFmtLong = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: TZ,
});

const monthFmt = new Intl.DateTimeFormat(LOCALE, {
  month: 'long',
  year: 'numeric',
  timeZone: TZ,
});

export function rupiah(n: number): string {
  return rupiahFmt.format(n).replace('Rp', 'Rp ').replace(/\s+/g, ' ').trim();
}

export function angka(n: number): string {
  return numberFmt.format(n);
}

export function persen(n: number, digits = 2): string {
  const s = (Math.round(n * 10 ** digits) / 10 ** digits)
    .toFixed(digits)
    .replace('.', ',');
  return `${s} %`;
}

export function tanggal(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  return dateFmt.format(date);
}

export function tanggalLengkap(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  return dateFmtLong.format(date);
}

export function bulanTahun(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  return monthFmt.format(date);
}

export function bulanDariPeriode(periode: string): string {
  // "YYYY-MM"
  const [y, m] = periode.split('-').map((x) => Number(x));
  const d = new Date(Date.UTC(y, m - 1, 1));
  return monthFmt.format(d);
}

export function satuanLabel(s: string): string {
  switch (s) {
    case 'm2':
      return 'm²';
    case 'm3':
      return 'm³';
    default:
      return s;
  }
}
