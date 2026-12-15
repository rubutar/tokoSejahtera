'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Drawer, DrawerFooter } from '@/components/ui/Drawer';
import { Field, Input, Textarea } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';
import { tambahSupplier, ubahSupplier } from './actions';

type Supplier = {
  id: number;
  nama: string;
  telepon: string | null;
  alamat: string | null;
  catatan: string | null;
};

type Props = {
  open: boolean;
  mode: 'tambah' | 'ubah';
  supplier?: Supplier | null;
};

export function SupplierDrawer({ open, mode, supplier }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [state, setState] = React.useState({
    nama: supplier?.nama ?? '',
    telepon: supplier?.telepon ?? '',
    alamat: supplier?.alamat ?? '',
    catatan: supplier?.catatan ?? '',
  });
  const [saving, setSaving] = React.useState(false);
  const initial = React.useRef(state);
  const dirty = JSON.stringify(state) !== JSON.stringify(initial.current);

  function close() {
    router.replace('/supplier');
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setSaving(true);
    const res =
      mode === 'tambah' ? await tambahSupplier(fd) : await ubahSupplier(supplier!.id, fd);
    setSaving(false);
    if (!res.ok) {
      toast.show({ tone: 'danger', message: res.error });
      return;
    }
    toast.show({ tone: 'ok', message: res.message });
    close();
    router.refresh();
  }

  return (
    <Drawer
      open={open}
      onClose={close}
      title={mode === 'tambah' ? 'Tambah supplier' : `Ubah ${supplier?.nama}`}
      dirty={dirty}
      footer={
        <DrawerFooter>
          <Button variant="secondary" onClick={close} type="button">
            Batal
          </Button>
          <Button variant="primary" type="submit" form="form-supplier" loading={saving}>
            Simpan
          </Button>
        </DrawerFooter>
      }
    >
      <form id="form-supplier" onSubmit={onSubmit} className="flex flex-col gap-4">
        <Field label="Nama" required htmlFor="s-nama">
          <Input
            id="s-nama"
            name="nama"
            value={state.nama}
            onChange={(e) => setState({ ...state, nama: e.target.value })}
            required
          />
        </Field>
        <Field label="Telepon" htmlFor="s-tel">
          <Input
            id="s-tel"
            name="telepon"
            value={state.telepon}
            onChange={(e) => setState({ ...state, telepon: e.target.value })}
          />
        </Field>
        <Field label="Alamat" htmlFor="s-alamat">
          <Input
            id="s-alamat"
            name="alamat"
            value={state.alamat}
            onChange={(e) => setState({ ...state, alamat: e.target.value })}
          />
        </Field>
        <Field label="Catatan" htmlFor="s-catatan">
          <Textarea
            id="s-catatan"
            name="catatan"
            rows={3}
            value={state.catatan}
            onChange={(e) => setState({ ...state, catatan: e.target.value })}
          />
        </Field>
      </form>
    </Drawer>
  );
}
