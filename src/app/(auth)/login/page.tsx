import { Archive } from 'lucide-react';
import { LoginForm } from './LoginForm';

export const metadata = { title: 'Masuk · Sejahtera Besi' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const sp = await searchParams;
  return (
    <div className="min-h-screen bg-canvas">
      <div className="mx-auto flex min-h-screen max-w-[1440px] items-center justify-center px-6">
        <div className="w-[420px] rounded-[10px] border border-line bg-surface p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-accent text-accent-on">
              <Archive size={18} strokeWidth={1.75} />
            </div>
            <div className="leading-tight">
              <p className="font-mono text-[13px] font-bold tracking-wide text-ink">
                TOKO SEJAHTERA BESI
              </p>
              <p className="text-[11.5px] text-ink-2">
                Jl. Raya Banjarsari 134, Ciamis · sejak 1983
              </p>
            </div>
          </div>
          <div className="my-5 border-t border-dashed border-line" />
          <h1 className="text-[22px] font-bold text-ink">Masuk</h1>
          <p className="mt-1 mb-5 text-[13px] text-ink-2">Khusus pemilik toko.</p>
          <LoginForm next={sp.next} />
          <p className="mt-6 text-center text-[12.5px] text-ink-2">
            Lupa kata sandi? Hubungi pengembang sistem.
          </p>
        </div>
      </div>
    </div>
  );
}
