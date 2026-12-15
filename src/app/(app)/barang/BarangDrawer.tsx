'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Drawer, DrawerFooter } from '@/components/ui/Drawer';
import { Field, Input, Select } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';
import { SATUAN } from '@/lib/validation/barang';
import { tambahBarang, ubahBarang } from './actions';

type Kategori = { id: number; nama: string };

type Barang = {
  kode: string;
  nama: string;
  kategoriId: number;
  satuan: (typeof SATUAN)[number];
  hargaBeli: number;
  hargaJual: number;
  stok: number;
  stokMinimum: number;
};

type Props = {
  open: boolean;
  mode: 'tambah' | 'ubah';
  kategori: Kategori[];
  barang?: Barang | null;
};

const SATUAN_LABEL: Record<(typeof SATUAN)[number], string> = {
  sak: 'sak',
  batang: 'batang',
  lembar: 'lembar',
  dus: 'dus',
  m2: 'm²',
  m3: 'm³',
  kg: 'kg',
  rol: 'rol',
  galon: 'galon',
  pail: 'pail',
  buah: 'buah',
};

export function BarangDrawer({ open, mode, kategori, barang }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [state, setState] = React.useState({
    nama: barang?.nama ?? '',
    kategoriId: barang?.kategoriId ?? kategori[0]?.id ?? 0,
    satuan: (barang?.satuan ?? 'sak') as (typeof SATUAN)[number],
    hargaBeli: barang?.hargaBeli ?? 0,
    hargaJual: barang?.hargaJual ?? 0,
    stokAwal: 0,
    stokMinimum: barang?.stokMinimum ?? 0,
  });
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [saving, setSaving] = React.useState(false);
  const initial = React.useRef(state);
  const dirty = JSON.stringify(state) !== JSON.stringify(initial.current);

  function close() {
    router.replace('/barang');
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setSaving(true);
    try {
      const res =
        mode === 'tambah' ? await tambahBarang(fd) : await ubahBarang(barang!.kode, fd);
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        toast.show({ tone: 'danger', message: res.error });
        return;
      }
      toast.show({ tone: 'ok', message: res.message ?? 'Tersimpan' });
      close();
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer
      open={open}
      onClose={close}
      title={mode === 'tambah' ? 'Tambah barang' : `Ubah ${barang?.kode}`}
      dirty={dirty}
      footer={
        <DrawerFooter>
          <Button variant="secondary" onClick={close} type="button">
            Batal
          </Button>
          <Button variant="primary" type="submit" form="form-barang" loading={saving}>
            Simpan
          </Button>
        </DrawerFooter>
      }
    >
      <form id="form-barang" onSubmit={onSubmit} className="flex flex-col gap-4">
        <Field label="Kode">
          <Input disabled value={mode === 'ubah' ? barang!.kode : 'Dibuat otomatis'} />
        </Field>
        <Field label="Nama" required error={errors.nama} htmlFor="b-nama">
          <Input
            id="b-nama"
            name="nama"
            value={state.nama}
            onChange={(e) => setState({ ...state, nama: e.target.value })}
            invalid={!!errors.nama}
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Kategori" required error={errors.kategoriId} htmlFor="b-kategori">
            <Select
              id="b-kategori"
              name="kategoriId"
              value={state.kategoriId}
              onChange={(e) => setState({ ...state, kategoriId: Number(e.target.value) })}
              invalid={!!errors.kategoriId}
            >
              {kategori.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Satuan" required error={errors.satuan} htmlFor="b-satuan">
            <Select
              id="b-satuan"
              name="satuan"
              value={state.satuan}
              onChange={(e) =>
                setState({ ...state, satuan: e.target.value as (typeof SATUAN)[number] })
              }
            >
              {SATUAN.map((s) => (
                <option key={s} value={s}>
                  {SATUAN_LABEL[s]}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Harga beli" required error={errors.hargaBeli} htmlFor="b-beli">
            <Input
              id="b-beli"
              name="hargaBeli"
              type="number"
              min={0}
              mono
              value={state.hargaBeli}
              onChange={(e) => setState({ ...state, hargaBeli: Number(e.target.value) })}
              invalid={!!errors.hargaBeli}
            />
          </Field>
          <Field label="Harga jual" required error={errors.hargaJual} htmlFor="b-jual"
            hint="Harus di atas harga beli">
            <Input
              id="b-jual"
              name="hargaJual"
              type="number"
              min={0}
              mono
              value={state.hargaJual}
              onChange={(e) => setState({ ...state, hargaJual: Number(e.target.value) })}
              invalid={!!errors.hargaJual}
            />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {mode === 'tambah' ? (
            <Field label="Stok awal" error={errors.stokAwal} htmlFor="b-awal"
              hint="Dicatat sebagai SALDO_AWAL">
              <Input
                id="b-awal"
                name="stokAwal"
                type="number"
                min={0}
                mono
                value={state.stokAwal}
                onChange={(e) => setState({ ...state, stokAwal: Number(e.target.value) })}
              />
            </Field>
          ) : (
            <Field label="Stok saat ini">
              <Input disabled mono value={barang!.stok} />
            </Field>
          )}
          <Field label="Stok minimum" required error={errors.stokMinimum} htmlFor="b-min">
            <Input
              id="b-min"
              name="stokMinimum"
              type="number"
              min={0}
              mono
              value={state.stokMinimum}
              onChange={(e) => setState({ ...state, stokMinimum: Number(e.target.value) })}
              invalid={!!errors.stokMinimum}
            />
          </Field>
        </div>
      </form>
    </Drawer>
  );
}
