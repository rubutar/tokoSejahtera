import { Prisma } from '@prisma/client';

export async function kodeBarangBerikut(tx: Prisma.TransactionClient): Promise<string> {
  const terakhir = await tx.barang.findFirst({
    orderBy: { id: 'desc' },
    select: { kode: true },
  });
  const n = terakhir ? Number(terakhir.kode.replace('BRG-', '')) + 1 : 1;
  return `BRG-${String(n).padStart(3, '0')}`;
}

export async function nomorBarangMasukBerikut(
  tx: Prisma.TransactionClient,
  tanggal: Date,
): Promise<string> {
  const y = tanggal.getFullYear();
  const m = String(tanggal.getMonth() + 1).padStart(2, '0');
  const d = String(tanggal.getDate()).padStart(2, '0');
  const prefix = `BM-${y}${m}${d}-`;
  const terakhir = await tx.barangMasuk.findFirst({
    where: { nomor: { startsWith: prefix } },
    orderBy: { id: 'desc' },
    select: { nomor: true },
  });
  const n = terakhir ? Number(terakhir.nomor.slice(prefix.length)) + 1 : 1;
  return `${prefix}${String(n).padStart(3, '0')}`;
}
