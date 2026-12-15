import { z } from 'zod';

export const itemSchema = z.object({
  barangId: z.coerce.number().int().positive('Barang wajib dipilih'),
  jumlah: z.coerce.number().int().positive('Jumlah harus > 0'),
  hargaBeli: z.coerce.number().int().min(0, 'Harga beli tidak boleh negatif'),
});

export const barangMasukSchema = z.object({
  tanggal: z.string().min(1, 'Tanggal wajib diisi'),
  supplierId: z.coerce.number().int().positive('Supplier wajib dipilih'),
  noFaktur: z.string().optional().or(z.literal('')),
  catatan: z.string().optional().or(z.literal('')),
  items: z.array(itemSchema).min(1, 'Minimal satu baris barang'),
});

export type BarangMasukInput = z.infer<typeof barangMasukSchema>;
