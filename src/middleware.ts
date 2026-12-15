import { NextResponse, type NextRequest } from 'next/server';

// Guard sederhana: kalau cookie sesi tidak ada, arahkan ke /login?next=…
const PUBLIK = ['/login', '/_next', '/favicon.ico'];

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (PUBLIK.some((p) => pathname === p || pathname.startsWith(p + '/'))) {
    return NextResponse.next();
  }
  const cookie = req.cookies.get('sejahtera_sesi');
  if (!cookie) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
