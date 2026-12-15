'use client';

import * as React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Column, Table } from '@/components/ui/Table';
import { Field, Input } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';
import { hapusKategori, tambahKategori } from './actions';

export type KategoriRow = {
  id: number;
  nama: string;
  keterangan: string | null;
  jumlahBarang: number;
  contoh: string;
};

export function KategoriPanel({ rows }: { rows: KategoriRow[] }) {
  const router = useRouter();
  const toast = useToast();
  const [nama, setNama] = React.useState('');
  const [keterangan, setKeterangan] = React.useState('');
  const [adding, setAdding] = React.useState(false);
  const [newlyAdded, setNewlyAdded] = React.useState<number | null>(null);
  const [lastDeleted, setLastDeleted] = React.useState<{
    nama: string;
    keterangan: string;
  } | null>(null);

  async function onTambah(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setAdding(true);
    const res = await tambahKategori(fd);
    setAdding(false);
    if (!res.ok) {
      toast.show({ tone: 'danger', message: res.error });
      return;
    }
    toast.show({
      tone: 'ok',
      message: res.message,
      onUndo: async () => {
        await hapusKategori(res.data.id);
        router.refresh();
      },
    });
    setNama('');
    setKeterangan('');
    setNewlyAdded(res.data.id);
    router.refresh();
  }

  async function onHapus(r: KategoriRow) {
    if (r.jumlahBarang > 0) return;
    const snapshot = { nama: r.nama, keterangan: r.keterangan ?? '' };
    const res = await hapusKategori(r.id);
    if (!res.ok) {
      toast.show({ tone: 'danger', message: res.error });
      return;
    }
    setLastDeleted(snapshot);
    toast.show({
      tone: 'ok',
      message: res.message,
      onUndo: async () => {
        const fd = new FormData();
        fd.set('nama', snapshot.nama);
        if (snapshot.keterangan) fd.set('keterangan', snapshot.keterangan);
        await tambahKategori(fd);
        setLastDeleted(null);
        router.refresh();
      },
    });
    router.refresh();
  }

  const columns: Column<KategoriRow>[] = [
    {
      key: 'nama',
      header: 'Nama',
      render: (r) => <span className="font-semibold text-ink">{r.nama}</span>,
    },
    {
      key: 'jumlah',
      header: 'Jumlah barang',
      align: 'right',
      mono: true,
      width: '160px',
      render: (r) => r.jumlahBarang,
    },
    {
      key: 'contoh',
      header: 'Contoh isi',
      render: (r) => <span className="text-ink-2">{r.contoh || r.keterangan || '—'}</span>,
    },
    {
      key: 'aksi',
      header: <span className="sr-only">Aksi</span>,
      align: 'right',
      width: '130px',
      render: (r) => (
        <button
          type="button"
          onClick={() => onHapus(r)}
          disabled={r.jumlahBarang > 0}
          title={r.jumlahBarang > 0 ? `dipakai ${r.jumlahBarang} barang` : 'Hapus'}
          aria-label={`Hapus ${r.nama}`}
          className="inline-flex items-center gap-2 text-[13px] text-ink-3 disabled:opacity-50 enabled:hover:text-danger"
        >
          <Trash2 size={16} strokeWidth={1.75} />
          {r.jumlahBarang > 0 ? `dipakai ${r.jumlahBarang} barang` : 'Hapus'}
        </button>
      ),
    },
  ];

  return (
    <div className="mt-5 flex flex-col gap-5">
      <form
        onSubmit={onTambah}
        className="rounded-card border border-line bg-surface p-4"
      >
        <div className="grid grid-cols-12 items-end gap-3">
          <div className="col-span-4">
            <Field label="Nama kategori baru" required htmlFor="k-nama">
              <Input
                id="k-nama"
                name="nama"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Mis. Perkakas & pengikat"
                required
              />
            </Field>
          </div>
          <div className="col-span-6">
            <Field label="Keterangan" htmlFor="k-ket">
              <Input
                id="k-ket"
                name="keterangan"
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder="Contoh isi, opsional"
              />
            </Field>
          </div>
          <div className="col-span-2">
            <Button
              type="submit"
              variant="primary"
              loading={adding}
              icon={<Plus size={16} strokeWidth={1.75} />}
              className="w-full"
            >
              Tambah
            </Button>
          </div>
        </div>
      </form>

      <Table
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        highlightKey={newlyAdded}
        empty="Belum ada kategori."
      />
    </div>
  );
}
