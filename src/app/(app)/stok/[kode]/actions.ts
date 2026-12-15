'use server';

import { revalidatePath } from 'next/cache';
import { JenisMutasi } from '@prisma/client';
import { db } from '@/lib/db';
import { catatMutasi, StokNegatifError } from '@/lib/stock';

export async function sesuaikanStok(formData: FormData) {
  const kode = String(formData.get('kode') ?? '');
  const jumlah = Number(formData.get('jumlah'));
  const alasan = String(formData.get('alasan') ?? '').trim();
  if (!Number.isFinite(jumlah) || jumlah === 0) {
    return { ok: false as const, error: 'Jumlah penyesuaian harus bukan nol' };
  }
  if (!alasan) return { ok: false as const, error: 'Alasan wajib diisi' };

  const barang = await db.barang.findUnique({ where: { kode } });
  if (!barang) return { ok: false as const, error: 'Barang tidak ditemukan' };

  try {
    await db.$transaction(async (tx) => {
      await catatMutasi(tx, {
        barangId: barang.id,
        tanggal: new Date(),
        jenis: JenisMutasi.PENYESUAIAN,
        jumlah,
        referensi: alasan,
      });
    });
  } catch (e) {
    if (e instanceof StokNegatifError) return;
    throw e;
  }

  revalidatePath(`/stok/${kode}`);
  revalidatePath('/stok');
  revalidatePath('/barang');
  return { ok: true as const, message: 'Penyesuaian dicatat' };
}
