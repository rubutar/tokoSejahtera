export function statusStok(stok: number, minimum: number): 'Habis' | 'Menipis' | 'Aman' {
  if (stok <= 0) return 'Habis';
  if (stok < minimum) return 'Menipis';
  return 'Aman';
}

export function segmenTerisi(stok: number, minimum: number): number {
  if (stok <= 0) return 0;
  const r = minimum === 0 ? 4 : stok / minimum;
  if (r < 1) return 1;
  if (r < 2) return 2;
  if (r < 3) return 3;
  return 4;
}
