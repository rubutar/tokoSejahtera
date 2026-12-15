'use server';

import { revalidatePath } from 'next/cache';
import { JenisMutasi } from '@prisma/client';
import { db } from '@/lib/db';
import { catatMutasi, StokNegatifError } from '@/lib/stock';

export type Entry = { barangId: number; jumlah: number };

export type ActionResult = { ok: true; message: string } | { ok: false; error: string };

export async function simpanRekap(tanggalStr: string, entries: Entry[]): Promise<ActionResult> {
  const tanggal = new Date(tanggalStr + 'T00:00:00Z');
  if (!tanggal || isNaN(tanggal.getTime())) return { ok: false, error: 'Tanggal tidak valid' };

  try {
    await db.$transaction(async (tx) => {
      // existing
      const lama = await tx.rekapPenjualan.findMany({ where: { tanggal } });
      const lamaMap = new Map(lama.map((l) => [l.barangId, l]));

      for (const e of entries) {
        if (!e.jumlah || e.jumlah <= 0) {
          // hapus kalau sebelumnya ada → mutasi penyesuaian positif
          const sebelum = lamaMap.get(e.barangId);
          if (sebelum) {
            await catatMutasi(tx, {
              barangId: e.barangId,
              tanggal,
              jenis: JenisMutasi.PENYESUAIAN,
              jumlah: sebelum.jumlah,
              referensi: `Rekap ${tanggalStr} dihapus`,
            });
            await tx.rekapPenjualan.delete({ where: { id: sebelum.id } });
          }
          continue;
        }

        const barang = await tx.barang.findUnique({ where: { id: e.barangId } });
        if (!barang) throw new Error(`Barang id ${e.barangId} tidak ditemukan`);

        const sebelum = lamaMap.get(e.barangId);
        const selisih = e.jumlah - (sebelum?.jumlah ?? 0);

        if (selisih !== 0) {
          // delta pengurangan stok adalah -selisih (karena jualan = keluar)
          await catatMutasi(tx, {
            barangId: e.barangId,
            tanggal,
            jenis: JenisMutasi.KELUAR,
            jumlah: -selisih,
            referensi: `Rekap ${tanggalStr}`,
          });
        }

        if (sebelum) {
          await tx.rekapPenjualan.update({
            where: { id: sebelum.id },
            data: { jumlah: e.jumlah },
          });
        } else {
          await tx.rekapPenjualan.create({
            data: {
              tanggal,
              barangId: e.barangId,
              jumlah: e.jumlah,
              hargaJual: barang.hargaJual,
            },
          });
        }
      }
    });
  } catch (e) {
    if (e instanceof StokNegatifError) return { ok: false, error: e.message };
    const msg = e instanceof Error ? e.message : 'Gagal menyimpan rekap';
    return { ok: false, error: msg };
  }

  revalidatePath('/penjualan');
  revalidatePath('/stok');
  revalidatePath('/barang');
  return { ok: true, message: `Rekap tanggal ${tanggalStr} disimpan` };
}
