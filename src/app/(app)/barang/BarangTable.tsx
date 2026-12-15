'use client';

import * as React from 'react';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { Column, Table } from '@/components/ui/Table';
import { StockMeter } from '@/components/ui/StockMeter';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useToast } from '@/components/ui/Toast';
import { rupiah, satuanLabel } from '@/lib/format';
import { hapusBarang } from './actions';
import { useRouter } from 'next/navigation';

type Row = {
  kode: string;
  nama: string;
  kategori: string;
  satuan: string;
  hargaJual: number;
  stok: number;
  stokMinimum: number;
};

export function BarangTable({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const toast = useToast();
  const [konfirmasi, setKonfirmasi] = React.useState<Row | null>(null);
  const [loading, setLoading] = React.useState(false);

  const columns: Column<Row>[] = [
    { key: 'kode', header: 'Kode', mono: true, width: '110px', render: (r) => r.kode },
    {
      key: 'nama',
      header: 'Nama',
      render: (r) => <span className="font-semibold text-ink">{r.nama}</span>,
    },
    { key: 'kategori', header: 'Kategori', render: (r) => r.kategori },
    { key: 'satuan', header: 'Satuan', render: (r) => satuanLabel(r.satuan) },
    {
      key: 'harga',
      header: 'Harga jual',
      align: 'right',
      mono: true,
      render: (r) => rupiah(r.hargaJual),
    },
    {
      key: 'stok',
      header: 'Stok',
      render: (r) => (
        <StockMeter stok={r.stok} minimum={r.stokMinimum} satuan={satuanLabel(r.satuan)} />
      ),
    },
    {
      key: 'aksi',
      header: <span className="sr-only">Aksi</span>,
      align: 'right',
      width: '130px',
      render: (r) => (
        <div className="flex items-center justify-end gap-3">
          <Link
            href={`/barang?ubah=${r.kode}`}
            className="text-[13.5px] font-semibold text-ink hover:underline"
          >
            Ubah
          </Link>
          <button
            type="button"
            aria-label={`Hapus ${r.nama}`}
            onClick={() => setKonfirmasi(r)}
            className="text-ink-3 hover:text-danger"
          >
            <Trash2 size={16} strokeWidth={1.75} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <Table
        columns={columns}
        rows={rows}
        rowKey={(r) => r.kode}
        empty={<div>Belum ada barang. Tambah barang pertama.</div>}
      />
      <ConfirmDialog
        open={!!konfirmasi}
        title={konfirmasi ? `Hapus ${konfirmasi.nama}?` : ''}
        description="Kalau barang sudah punya transaksi, barang hanya akan dinonaktifkan dan hilang dari daftar."
        confirmLabel="Hapus"
        loading={loading}
        onCancel={() => setKonfirmasi(null)}
        onConfirm={async () => {
          if (!konfirmasi) return;
          setLoading(true);
          const res = await hapusBarang(konfirmasi.kode);
          setLoading(false);
          if (res.ok) {
            toast.show({ tone: 'ok', message: res.message ?? 'Dihapus' });
          } else {
            toast.show({ tone: 'danger', message: res.error });
          }
          setKonfirmasi(null);
          router.refresh();
        }}
      />
    </>
  );
}
