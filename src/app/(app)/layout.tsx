import { wajibLogin } from '@/lib/auth';
import { Sidebar } from '@/components/layout/Sidebar';
import { ToastProvider } from '@/components/ui/Toast';

export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const sesi = await wajibLogin('/');
  return (
    <ToastProvider>
      <div className="flex min-h-screen">
        <Sidebar namaLengkap={sesi.namaLengkap ?? 'Pemilik toko'} />
        <main className="flex-1 overflow-x-auto px-10 py-8">{children}</main>
      </div>
    </ToastProvider>
  );
}
