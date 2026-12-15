import { z } from 'zod';

export const supplierSchema = z.object({
  nama: z.string().trim().min(1, 'Nama wajib diisi'),
  telepon: z.string().trim().optional().or(z.literal('')),
  alamat: z.string().trim().optional().or(z.literal('')),
  catatan: z.string().trim().optional().or(z.literal('')),
});

export type SupplierInput = z.infer<typeof supplierSchema>;
