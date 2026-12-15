import { Prisma, JenisMutasi } from '@prisma/client';
import { db } from './db';

export type MutasiInput = {
  barangId: number;
  tanggal: Date;
  jenis: JenisMutasi;
  jumlah: number; // positif tambah, negatif kurang
  referensi?: string | null;
};

export class StokNegatifError extends Error {
  constructor(public sisa: number) {
    super(`Sisa stok ${sisa}`);
    this.name = 'StokNegatifError';
  }
}

export async function catatMutasi(
  tx: Prisma.TransactionClient,
  input: MutasiInput,
): Promise<number> {
  const barang = await tx.barang.findUnique({ where: { id: input.barangId } });
  if (!barang) throw new Error(`Barang id ${input.barangId} tidak ditemukan`);
  const stokSesudah = barang.stok + input.jumlah;
  if (stokSesudah < 0) throw new StokNegatifError(barang.stok);
  await tx.barang.update({
    where: { id: input.barangId },
    data: { stok: stokSesudah },
  });
  await tx.mutasiStok.create({
    data: {
      barangId: input.barangId,
      tanggal: input.tanggal,
      jenis: input.jenis,
      jumlah: input.jumlah,
      stokSesudah,
      referensi: input.referensi ?? null,
    },
  });
  return stokSesudah;
}

export async function dalamTransaksi<T>(
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  return db.$transaction(fn);
}
