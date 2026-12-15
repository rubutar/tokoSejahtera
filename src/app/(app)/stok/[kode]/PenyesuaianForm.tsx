'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';
import { sesuaikanStok } from './actions';

export function PenyesuaianForm({ kode }: { kode: string }) {
  const router = useRouter();
  const toast = useToast();
  const [jumlah, setJumlah] = React.useState<number | ''>('');
  const [alasan, setAlasan] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setSaving(true);
    const res = await sesuaikanStok(fd);
    setSaving(false);
    if (res?.ok === false) {
      toast.show({ tone: 'danger', message: res.error });
      return;
    }
    toast.show({ tone: 'ok', message: 'Penyesuaian dicatat' });
    setJumlah('');
    setAlasan('');
    router.refresh();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-card border border-line bg-surface p-4"
    >
      <h3 className="text-[15px] font-bold text-ink">Penyesuaian stok</h3>
      <p className="mt-0.5 text-[12.5px] text-ink-2">
        Pakai angka negatif untuk mengurangi. Alasan wajib (stock opname, barang rusak, dll.).
      </p>
      <input type="hidden" name="kode" value={kode} />
      <div className="mt-3 grid grid-cols-6 items-end gap-3">
        <div className="col-span-2">
          <Field label="Jumlah" required htmlFor="ps-jml">
            <Input
              id="ps-jml"
              name="jumlah"
              type="number"
              mono
              value={jumlah}
              onChange={(e) => setJumlah(e.target.value === '' ? '' : Number(e.target.value))}
            />
          </Field>
        </div>
        <div className="col-span-3">
          <Field label="Alasan" required htmlFor="ps-alasan">
            <Textarea
              id="ps-alasan"
              name="alasan"
              rows={1}
              value={alasan}
              onChange={(e) => setAlasan(e.target.value)}
            />
          </Field>
        </div>
        <Button variant="primary" type="submit" loading={saving}>
          Catat
        </Button>
      </div>
    </form>
  );
}
