'use server';

import { redirect } from 'next/navigation';
import { coba_login, getSession } from '@/lib/auth';
import { loginSchema } from '@/lib/validation/login';

export type LoginState = {
  error?: string;
  username?: string;
};

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    username: formData.get('username'),
    password: formData.get('password'),
    next: formData.get('next') ?? undefined,
  });
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Masukan tidak valid.',
      username: String(formData.get('username') ?? ''),
    };
  }
  const hasil = await coba_login(parsed.data.username, parsed.data.password);
  if (!hasil.ok) {
    return { error: hasil.alasan, username: parsed.data.username };
  }
  const s = await getSession();
  s.userId = hasil.userId;
  s.namaLengkap = hasil.namaLengkap;
  await s.save();
  const next = parsed.data.next && parsed.data.next.startsWith('/') ? parsed.data.next : '/';
  redirect(next);
}
