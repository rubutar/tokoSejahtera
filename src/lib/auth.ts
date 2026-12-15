import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getIronSession, SessionOptions } from 'iron-session';
import bcrypt from 'bcryptjs';
import { db } from './db';

export type SessionData = {
  userId?: number;
  namaLengkap?: string;
};

const sessionOptions: SessionOptions = {
  cookieName: 'sejahtera_sesi',
  password: process.env.SESSION_SECRET ?? 'ganti-dengan-rahasia-minimal-32-karakter-ya',
  cookieOptions: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    // 8 jam
    maxAge: 60 * 60 * 8,
  },
};

export async function getSession() {
  const store = await cookies();
  return getIronSession<SessionData>(store, sessionOptions);
}

export async function sesiPengguna(): Promise<SessionData | null> {
  const s = await getSession();
  if (!s.userId) return null;
  return { userId: s.userId, namaLengkap: s.namaLengkap };
}

export async function wajibLogin(nextPath: string) {
  const s = await sesiPengguna();
  if (!s) {
    const target = encodeURIComponent(nextPath);
    redirect(`/login?next=${target}`);
  }
  return s!;
}

const KUNCI_MENIT = 5;
const BATAS_GAGAL = 5;

export async function coba_login(
  username: string,
  password: string,
): Promise<{ ok: true; userId: number; namaLengkap: string } | { ok: false; alasan: string }> {
  const user = await db.user.findUnique({ where: { username } });
  if (!user) {
    return { ok: false, alasan: 'Nama pengguna atau kata sandi salah.' };
  }
  if (user.terkunciSampai && user.terkunciSampai.getTime() > Date.now()) {
    const sisaMenit = Math.ceil((user.terkunciSampai.getTime() - Date.now()) / 60000);
    return {
      ok: false,
      alasan: `Login dikunci. Coba lagi dalam ${sisaMenit} menit.`,
    };
  }
  const cocok = await bcrypt.compare(password, user.passwordHash);
  if (!cocok) {
    const gagal = user.gagalLogin + 1;
    const terkunci = gagal >= BATAS_GAGAL ? new Date(Date.now() + KUNCI_MENIT * 60_000) : null;
    await db.user.update({
      where: { id: user.id },
      data: { gagalLogin: gagal, terkunciSampai: terkunci ?? undefined },
    });
    return { ok: false, alasan: 'Nama pengguna atau kata sandi salah.' };
  }
  await db.user.update({
    where: { id: user.id },
    data: { gagalLogin: 0, terkunciSampai: null },
  });
  return { ok: true, userId: user.id, namaLengkap: user.namaLengkap };
}
