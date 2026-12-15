'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { JenisMutasi } from '@prisma/client';
import { db } from '@/lib/db';
import { nomorBarangMasukBerikut } from '@/lib/kode';
import { barangMasukSchema } from '@/lib/validation/barangMasuk';
import { catatMutasi, StokNegatifError } from '@/lib/stock';

export type ActionResult<T = unknown> =
  | { ok: true; data: T; message?: string }
  | { ok: false; error: string };

export async function simpanBarangMasuk(
  formData: FormData,
): Promise<ActionResult<{ nomor: string }>> {
  const raw = Object.fromEntries(formData);
  // items masuk sebagai JSON string
  let items: unknown = [];
  try {
    items = JSON.parse(String(raw.items ?? '[]'));
  } catch {
    return { ok: false, error: 'Format item tidak valid' };
  }

  const parsed = barangMasukSchema.safeParse({
    tanggal: raw.tanggal,
    supplierId: raw.supplierId,
    noFaktur: raw.noFaktur,
    catatan: raw.catatan,
    items,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]!.message };
  }
  const v = parsed.data;

  // cek duplikat barang di dalam satu transaksi
  const ids = v.items.map((i) => i.barangId);
  if (new Set(ids).size !== ids.length) {
    return { ok: false, error: 'Baris duplikat: satu barang hanya boleh satu baris.' };
  }

  const tanggal = new Date(v.tanggal + 'T00:00:00Z');
  if (tanggal.getTime() > Date.now()) {
    return { ok: false, error: 'Tanggal tidak boleh di masa depan' };
  }

  let nomor = '';
  try {
    await db.$transaction(async (tx) => {
      nomor = await nomorBarangMasukBerikut(tx, tanggal);
      const bm = await tx.barangMasuk.create({
        data: {
          nomor,
          tanggal,
          supplierId: v.supplierId,
          noFaktur: v.noFaktur || null,
          catatan: v.catatan || null,
        },
      });
      for (const it of v.items) {
        await tx.barangMasukItem.create({
          data: {
            barangMasukId: bm.id,
            barangId: it.barangId,
            jumlah: it.jumlah,
            hargaBeli: it.hargaBeli,
          },
        });
        await catatMutasi(tx, {
          barangId: it.barangId,
          tanggal,
          jenis: JenisMutasi.MASUK,
          jumlah: it.jumlah,
          referensi: nomor,
        });
      }
    });
  } catch (e) {
    if (e instanceof StokNegatifError) return { ok: false, error: e.message };
    return { ok: false, error: 'Gagal menyimpan barang masuk' };
  }

  revalidatePath('/barang-masuk');
  revalidatePath('/stok');
  revalidatePath('/barang');
  return { ok: true, data: { nomor }, message: `Barang masuk ${nomor} disimpan` };
}

export async function batalkanBarangMasuk(id: number): Promise<ActionResult> {
  const bm = await db.barangMasuk.findUnique({
    where: { id },
    include: { items: true },
  });
  if (!bm) return { ok: false, error: 'Transaksi tidak ditemukan' };
  if (bm.dibatalkan) return { ok: false, error: 'Transaksi sudah dibatalkan' };
  const batasJam = 24;
  if (Date.now() - bm.createdAt.getTime() > batasJam * 3600 * 1000) {
    return { ok: false, error: 'Batas pembatalan 24 jam sudah lewat' };
  }

  try {
    await db.$transaction(async (tx) => {
      for (const it of bm.items) {
        await catatMutasi(tx, {
          barangId: it.barangId,
          tanggal: new Date(),
          jenis: JenisMutasi.BATAL_MASUK,
          jumlah: -it.jumlah,
          referensi: bm.nomor,
        });
      }
      await tx.barangMasuk.update({
        where: { id },
        data: { dibatalkan: true },
      });
    });
  } catch (e) {
    if (e instanceof StokNegatifError) return { ok: false, error: e.message };
    return { ok: false, error: 'Gagal membatalkan' };
  }

  revalidatePath('/barang-masuk');
  revalidatePath('/stok');
  return { ok: true, data: null, message: `Transaksi ${bm.nomor} dibatalkan` };
}

export async function simpanBarangMasukRedirect(formData: FormData) {
  const res = await simpanBarangMasuk(formData);
  if (res.ok) redirect(`/barang-masuk?ok=${res.data.nomor}`);
  return res;
}
