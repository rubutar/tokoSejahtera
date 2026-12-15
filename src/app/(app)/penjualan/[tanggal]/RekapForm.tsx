'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';
import { rupiah, satuanLabel } from '@/lib/format';
import { simpanRekap } from '../actions';

type Barang = {
  id: number;
  kode: string;
  nama: string;
  satuan: string;
  stok: number;
  hargaJual: number;
  jumlahLama: number;
};

export function RekapForm({ tanggal, barang }: { tanggal: string; barang: Barang[] }) {
  const router = useRouter();
  const toast = useToast();
  const [jumlah, setJumlah] = React.useState<Record<number, number | ''>>(
    Object.fromEntries(barang.map((b) => [b.id, b.jumlahLama || ''])),
  );
  const [saving, setSaving] = React.useState(false);

  function sisaUntuk(b: Barang): number {
    const j = typeof jumlah[b.id] === 'number' ? (jumlah[b.id] as number) : 0;
    return b.stok + b.jumlahLama - j;
  }

  const totalUnit = Object.values(jumlah).reduce<number>(
    (a, v) => a + (typeof v === 'number' ? v : 0),
    0,
  );
  const totalRp = barang.reduce((s, b) => {
    const j = typeof jumlah[b.id] === 'number' ? (jumlah[b.id] as number) : 0;
    return s + j * b.hargaJual;
  }, 0);

  async function onSimpan() {
    const entries = barang.map((b) => ({
      barangId: b.id,
      jumlah: typeof jumlah[b.id] === 'number' ? (jumlah[b.id] as number) : 0,
    }));
    for (const b of barang) {
      const j = typeof jumlah[b.id] === 'number' ? (jumlah[b.id] as number) : 0;
      if (j > b.stok + b.jumlahLama) {
        toast.show({ tone: 'danger', message: `${b.nama}: Sisa stok ${b.stok + b.jumlahLama}` });
        return;
      }
    }
    setSaving(true);
    const res = await simpanRekap(tanggal, entries);
    setSaving(false);
    if (res.ok) {
      toast.show({ tone: 'ok', message: res.message });
      router.refresh();
    } else {
      toast.show({ tone: 'danger', message: res.error });
    }
  }

  return (
    <>
      <div className="overflow-hidden rounded-card border border-line bg-surface">
        <table className="w-full border-collapse text-[13.5px]">
          <thead className="bg-surface-sub">
            <tr>
              <th className="h-10 px-4 text-left text-[12px] font-semibold text-ink-2" style={{ width: 110 }}>
                Kode
              </th>
              <th className="h-10 px-4 text-left text-[12px] font-semibold text-ink-2">Nama</th>
              <th className="h-10 px-4 text-right text-[12px] font-semibold text-ink-2" style={{ width: 140 }}>
                Stok tersedia
              </th>
              <th className="h-10 px-4 text-right text-[12px] font-semibold text-ink-2" style={{ width: 140 }}>
                Harga jual
              </th>
              <th className="h-10 px-4 text-right text-[12px] font-semibold text-ink-2" style={{ width: 140 }}>
                Jumlah terjual
              </th>
            </tr>
          </thead>
          <tbody>
            {barang.map((b) => {
              const sisa = sisaUntuk(b);
              const j = jumlah[b.id];
              const salah = typeof j === 'number' && j > b.stok + b.jumlahLama;
              return (
                <tr
                  key={b.id}
                  className="border-t border-line-soft"
                  style={{ height: 52 }}
                >
                  <td className="num px-4">{b.kode}</td>
                  <td className="px-4">
                    <span className="font-semibold text-ink">{b.nama}</span>
                    <span className="ml-2 text-ink-3">· {satuanLabel(b.satuan)}</span>
                  </td>
                  <td className="num px-4 text-right">{sisa}</td>
                  <td className="num px-4 text-right">{rupiah(b.hargaJual)}</td>
                  <td className="px-4">
                    <Input
                      type="number"
                      min={0}
                      mono
                      invalid={salah}
                      value={j}
                      onChange={(e) =>
                        setJumlah((prev) => ({
                          ...prev,
                          [b.id]: e.target.value === '' ? '' : Number(e.target.value),
                        }))
                      }
                      aria-label={`Jumlah terjual ${b.nama}`}
                      className="text-right"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-[13px] text-ink-2">
          Total unit:{' '}
          <span className="num font-semibold text-ink">{totalUnit}</span> · Total nilai:{' '}
          <span className="num font-semibold text-ink">{rupiah(totalRp)}</span>
        </p>
        <Button variant="primary" onClick={onSimpan} loading={saving}>
          Simpan rekap
        </Button>
      </div>
    </>
  );
}
