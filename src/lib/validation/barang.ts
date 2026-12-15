import { z } from 'zod';

export const SATUAN = [
  'sak',
  'batang',
  'lembar',
  'dus',
  'm2',
  'm3',
  'kg',
  'rol',
  'galon',
  'pail',
  'buah',
] as const;

export const barangSchema = z
  .object({
    nama: z.string().trim().min(1, 'Nama wajib diisi'),
    kategoriId: z.coerce.number().int().positive('Kategori wajib dipilih'),
    satuan: z.enum(SATUAN, { message: 'Satuan tidak dikenal' }),
    hargaBeli: z.coerce.number().int().min(0, 'Harga beli tidak boleh negatif'),
    hargaJual: z.coerce.number().int().min(0, 'Harga jual tidak boleh negatif'),
    stokAwal: z.coerce.number().int().min(0, 'Stok awal tidak boleh negatif').optional(),
    stokMinimum: z.coerce.number().int().min(0, 'Stok minimum tidak boleh negatif'),
  })
  .refine((v) => v.hargaJual > v.hargaBeli, {
    path: ['hargaJual'],
    message: 'Harus di atas harga beli',
  });

export type BarangInput = z.infer<typeof barangSchema>;
