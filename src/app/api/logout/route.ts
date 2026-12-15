import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

export async function POST() {
  const s = await getSession();
  s.destroy();
  return NextResponse.redirect(new URL('/login', process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'));
}
