'use server';

import { revalidatePath } from 'next/cache';
import { Prisma } from '@prisma/client';
import { db } from '@/lib/db';
import { z } from 'zod';

const schema = z.object({
  nama: z.string().trim().min(1, 'Nama wajib diisi'),
  keterangan: z.string().trim().optional().or(z.literal('')),
});

export async function tambahKategori(formData: FormData) {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]!.message };
  }
  try {
    const existing = await db.kategori.findFirst({
      where: { nama: { equals: parsed.data.nama, mode: 'insensitive' } },
    });
    if (existing) return { ok: false as const, error: 'Nama kategori sudah dipakai' };
    const k = await db.kategori.create({
      data: {
        nama: parsed.data.nama,
        keterangan: parsed.data.keterangan || null,
      },
    });
    revalidatePath('/barang/kategori');
    return { ok: true as const, data: { id: k.id, nama: k.nama }, message: `Kategori ${k.nama} ditambahkan` };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      return { ok: false as const, error: 'Nama kategori sudah dipakai' };
    }
    return { ok: false as const, error: 'Gagal menyimpan kategori' };
  }
}

export async function hapusKategori(id: number) {
  const count = await db.barang.count({ where: { kategoriId: id } });
  if (count > 0) return { ok: false as const, error: `Dipakai ${count} barang` };
  await db.kategori.delete({ where: { id } });
  revalidatePath('/barang/kategori');
  return { ok: true as const, data: null, message: 'Kategori dihapus' };
}
