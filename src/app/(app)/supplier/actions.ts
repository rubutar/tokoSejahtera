'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { supplierSchema } from '@/lib/validation/supplier';

function fromForm(fd: FormData) {
  return {
    nama: fd.get('nama') ?? '',
    telepon: fd.get('telepon') ?? '',
    alamat: fd.get('alamat') ?? '',
    catatan: fd.get('catatan') ?? '',
  };
}

export async function tambahSupplier(fd: FormData) {
  const parsed = supplierSchema.safeParse(fromForm(fd));
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]!.message };
  }
  const v = parsed.data;
  const s = await db.supplier.create({
    data: {
      nama: v.nama,
      telepon: v.telepon || null,
      alamat: v.alamat || null,
      catatan: v.catatan || null,
    },
  });
  revalidatePath('/supplier');
  return { ok: true as const, data: { id: s.id }, message: `Supplier ${s.nama} ditambahkan` };
}

export async function ubahSupplier(id: number, fd: FormData) {
  const parsed = supplierSchema.safeParse(fromForm(fd));
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]!.message };
  }
  const v = parsed.data;
  await db.supplier.update({
    where: { id },
    data: {
      nama: v.nama,
      telepon: v.telepon || null,
      alamat: v.alamat || null,
      catatan: v.catatan || null,
    },
  });
  revalidatePath('/supplier');
  return { ok: true as const, data: null, message: 'Supplier diperbarui' };
}

export async function nonaktifkanSupplier(id: number) {
  const dipakai = await db.barangMasuk.count({ where: { supplierId: id } });
  if (dipakai > 0) {
    await db.supplier.update({ where: { id }, data: { aktif: false } });
    revalidatePath('/supplier');
    return { ok: true as const, data: null, message: 'Supplier dinonaktifkan' };
  }
  await db.supplier.delete({ where: { id } });
  revalidatePath('/supplier');
  return { ok: true as const, data: null, message: 'Supplier dihapus' };
}
