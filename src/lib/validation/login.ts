import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Nama pengguna wajib diisi'),
  password: z.string().min(1, 'Kata sandi wajib diisi'),
  next: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
