'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Column, Table } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useToast } from '@/components/ui/Toast';
import { rupiah, tanggal } from '@/lib/format';
import { batalkanBarangMasuk } from './actions';

export type BMRow = {
  id: number;
  nomor: string;
  tanggal: string;
  supplier: string;
  jumlahBaris: number;
  total: number;
  dibatalkan: boolean;
  bisaBatal: boolean;
};

export function BarangMasukList({ rows }: { rows: BMRow[] }) {
  const router = useRouter();
  const toast = useToast();
  const [batal, setBatal] = React.useState<BMRow | null>(null);
  const [loading, setLoading] = React.useState(false);

  const columns: Column<BMRow>[] = [
    {
      key: 'nomor',
      header: 'Nomor',
      mono: true,
      width: '180px',
      render: (r) => (
        <span className="font-semibold text-ink">
          {r.nomor}
          {r.dibatalkan ? (
            <span className="ml-2 text-[12px] font-normal text-danger">Dibatalkan</span>
          ) : null}
        </span>
      ),
    },
    { key: 'tgl', header: 'Tanggal', mono: true, render: (r) => tanggal(r.tanggal) },
    { key: 'sup', header: 'Supplier', render: (r) => r.supplier },
    {
      key: 'brs',
      header: 'Baris',
      align: 'right',
      mono: true,
      width: '90px',
      render: (r) => r.jumlahBaris,
    },
    {
      key: 'total',
      header: 'Total',
      align: 'right',
      mono: true,
      width: '180px',
      render: (r) => rupiah(r.total),
    },
    {
      key: 'aksi',
      header: <span className="sr-only">Aksi</span>,
      align: 'right',
      width: '130px',
      render: (r) =>
        r.dibatalkan ? null : (
          <Button
            variant="ghost"
            type="button"
            disabled={!r.bisaBatal}
            title={!r.bisaBatal ? 'Lewat batas 24 jam' : undefined}
            onClick={() => setBatal(r)}
            className="text-[13.5px] text-danger disabled:text-ink-3"
          >
            Batalkan
          </Button>
        ),
    },
  ];

  return (
    <>
      <Table columns={columns} rows={rows} rowKey={(r) => r.id} empty="Belum ada barang masuk." />
      <ConfirmDialog
        open={!!batal}
        title={batal ? `Batalkan ${batal.nomor}?` : ''}
        description="Stok setiap barang akan dikurangi kembali. Pembatalan ditolak kalau membuat stok negatif."
        confirmLabel="Batalkan transaksi"
        loading={loading}
        onCancel={() => setBatal(null)}
        onConfirm={async () => {
          if (!batal) return;
          setLoading(true);
          const res = await batalkanBarangMasuk(batal.id);
          setLoading(false);
          if (res.ok) toast.show({ tone: 'ok', message: res.message ?? 'Dibatalkan' });
          else toast.show({ tone: 'danger', message: res.error });
          setBatal(null);
          router.refresh();
        }}
      />
    </>
  );
}
