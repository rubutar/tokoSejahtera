'use server';

import { revalidatePath } from 'next/cache';
import { JenisMutasi, Prisma } from '@prisma/client';
import { db } from '@/lib/db';
import { barangSchema } from '@/lib/validation/barang';
import { kodeBarangBerikut } from '@/lib/kode';

export type ActionResult<T = unknown> =
  | { ok: true; data: T; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

function fieldErrors(err: Prisma.PrismaClientKnownRequestError) {
  if (err.code === 'P2002') {
    return { nama: 'Nama barang sudah dipakai' };
  }
  return undefined;
}

export async function tambahBarang(formData: FormData): Promise<ActionResult<{ kode: string }>> {
  const parsed = barangSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fe: Record<string, string> = {};
    for (const i of parsed.error.issues) fe[String(i.path[0] ?? '_')] = i.message;
    return { ok: false, error: 'Periksa kembali isian', fieldErrors: fe };
  }
  const v = parsed.data;
  try {
    const kode = await db.$transaction(async (tx) => {
      const kode = await kodeBarangBerikut(tx);
      const barang = await tx.barang.create({
        data: {
          kode,
          nama: v.nama,
          kategoriId: v.kategoriId,
          satuan: v.satuan,
          hargaBeli: v.hargaBeli,
          hargaJual: v.hargaJual,
          stok: v.stokAwal ?? 0,
          stokMinimum: v.stokMinimum,
        },
      });
      if ((v.stokAwal ?? 0) > 0) {
        await tx.mutasiStok.create({
          data: {
            barangId: barang.id,
            tanggal: new Date(),
            jenis: JenisMutasi.SALDO_AWAL,
            jumlah: v.stokAwal!,
            stokSesudah: v.stokAwal!,
            referensi: 'Saldo awal',
          },
        });
      }
      return kode;
    });
    revalidatePath('/barang');
    return { ok: true, data: { kode }, message: `Barang ${kode} ditambahkan` };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      const fe = fieldErrors(e);
      if (fe) return { ok: false, error: 'Nama barang sudah dipakai', fieldErrors: fe };
    }
    return { ok: false, error: 'Gagal menyimpan barang' };
  }
}

export async function ubahBarang(
  kode: string,
  formData: FormData,
): Promise<ActionResult<{ kode: string }>> {
  const parsed = barangSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fe: Record<string, string> = {};
    for (const i of parsed.error.issues) fe[String(i.path[0] ?? '_')] = i.message;
    return { ok: false, error: 'Periksa kembali isian', fieldErrors: fe };
  }
  const v = parsed.data;
  try {
    await db.barang.update({
      where: { kode },
      data: {
        nama: v.nama,
        kategoriId: v.kategoriId,
        satuan: v.satuan,
        hargaBeli: v.hargaBeli,
        hargaJual: v.hargaJual,
        stokMinimum: v.stokMinimum,
      },
    });
    revalidatePath('/barang');
    return { ok: true, data: { kode }, message: `Barang ${kode} diperbarui` };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      const fe = fieldErrors(e);
      if (fe) return { ok: false, error: 'Nama barang sudah dipakai', fieldErrors: fe };
    }
    return { ok: false, error: 'Gagal menyimpan barang' };
  }
}

export async function hapusBarang(kode: string): Promise<ActionResult> {
  const barang = await db.barang.findUnique({
    where: { kode },
    include: {
      _count: {
        select: { barangMasukItem: true, rekapPenjualan: true, mutasi: true },
      },
    },
  });
  if (!barang) return { ok: false, error: 'Barang tidak ditemukan' };

  const adaTransaksi =
    barang._count.barangMasukItem + barang._count.rekapPenjualan > 0;
  if (adaTransaksi) {
    await db.barang.update({ where: { kode }, data: { aktif: false } });
  } else {
    await db.$transaction([
      db.mutasiStok.deleteMany({ where: { barangId: barang.id } }),
      db.penjualanHistoris.deleteMany({ where: { barangId: barang.id } }),
      db.barang.delete({ where: { kode } }),
    ]);
  }
  revalidatePath('/barang');
  return { ok: true, data: null, message: `Barang ${kode} dihapus` };
}
