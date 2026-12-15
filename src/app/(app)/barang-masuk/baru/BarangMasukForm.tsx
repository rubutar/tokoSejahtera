'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';
import { rupiah, satuanLabel } from '@/lib/format';
import { simpanBarangMasuk } from '../actions';

type Barang = {
  id: number;
  kode: string;
  nama: string;
  satuan: string;
  hargaBeli: number;
};

type Supplier = { id: number; nama: string };

type Baris = {
  key: number;
  barangId: number | '';
  jumlah: number | '';
  hargaBeli: number | '';
};

function barisKosong(): Baris {
  return { key: Math.random(), barangId: '', jumlah: '', hargaBeli: '' };
}

export function BarangMasukForm({ barang, supplier }: { barang: Barang[]; supplier: Supplier[] }) {
  const router = useRouter();
  const toast = useToast();
  const [tanggal, setTanggal] = React.useState(() => new Date().toISOString().slice(0, 10));
  const [supplierId, setSupplierId] = React.useState<number | ''>(supplier[0]?.id ?? '');
  const tanggalMaks = new Date().toISOString().slice(0, 10);
  const [noFaktur, setNoFaktur] = React.useState('');
  const [catatan, setCatatan] = React.useState('');
  const [baris, setBaris] = React.useState<Baris[]>([barisKosong()]);
  const [saving, setSaving] = React.useState(false);

  function setBarisBarang(i: number, barangId: number) {
    const b = barang.find((x) => x.id === barangId);
    setBaris((prev) =>
      prev.map((row, idx) =>
        idx === i ? { ...row, barangId, hargaBeli: b?.hargaBeli ?? row.hargaBeli } : row,
      ),
    );
  }

  const total = baris.reduce((acc, row) => {
    const j = typeof row.jumlah === 'number' ? row.jumlah : 0;
    const h = typeof row.hargaBeli === 'number' ? row.hargaBeli : 0;
    return acc + j * h;
  }, 0);

  async function onSimpan() {
    const items = baris
      .filter((r) => r.barangId && r.jumlah && r.hargaBeli !== '')
      .map((r) => ({
        barangId: Number(r.barangId),
        jumlah: Number(r.jumlah),
        hargaBeli: Number(r.hargaBeli),
      }));
    if (items.length === 0) {
      toast.show({ tone: 'danger', message: 'Minimal satu baris barang' });
      return;
    }
    const fd = new FormData();
    fd.set('tanggal', tanggal);
    fd.set('supplierId', String(supplierId));
    fd.set('noFaktur', noFaktur);
    fd.set('catatan', catatan);
    fd.set('items', JSON.stringify(items));
    setSaving(true);
    const res = await simpanBarangMasuk(fd);
    setSaving(false);
    if (!res.ok) {
      toast.show({ tone: 'danger', message: res.error });
      return;
    }
    toast.show({ tone: 'ok', message: res.message ?? 'Tersimpan' });
    router.push('/barang-masuk');
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-card border border-line bg-surface p-5">
        <div className="grid grid-cols-4 gap-4">
          <Field label="Tanggal" required htmlFor="bm-tgl">
            <Input
              id="bm-tgl"
              type="date"
              value={tanggal}
              max={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setTanggal(e.target.value)}
            />
          </Field>
          <Field label="Supplier" required htmlFor="bm-sup">
            <Select
              id="bm-sup"
              value={supplierId}
              onChange={(e) => setSupplierId(Number(e.target.value))}
            >
              {supplier.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="No. faktur supplier" htmlFor="bm-fak" hint="Opsional">
            <Input
              id="bm-fak"
              value={noFaktur}
              onChange={(e) => setNoFaktur(e.target.value)}
            />
          </Field>
          <Field label="Catatan" htmlFor="bm-cat">
            <Textarea
              id="bm-cat"
              rows={1}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-card border border-line bg-surface">
        <table className="w-full border-collapse text-[13.5px]">
          <thead className="bg-surface-sub">
            <tr>
              <th className="h-10 px-4 text-left text-[12px] font-semibold text-ink-2">Barang</th>
              <th className="h-10 px-4 text-right text-[12px] font-semibold text-ink-2" style={{ width: 110 }}>
                Jumlah
              </th>
              <th className="h-10 px-4 text-right text-[12px] font-semibold text-ink-2" style={{ width: 150 }}>
                Harga beli
              </th>
              <th className="h-10 px-4 text-right text-[12px] font-semibold text-ink-2" style={{ width: 170 }}>
                Subtotal
              </th>
              <th className="h-10 px-4" style={{ width: 48 }}>
                <span className="sr-only">Hapus</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {baris.map((row, i) => {
              const b = barang.find((x) => x.id === row.barangId);
              const j = typeof row.jumlah === 'number' ? row.jumlah : 0;
              const h = typeof row.hargaBeli === 'number' ? row.hargaBeli : 0;
              const subtotal = j * h;
              return (
                <tr key={row.key} className="border-t border-line-soft">
                  <td className="px-3 py-2">
                    <Select
                      value={row.barangId}
                      onChange={(e) => setBarisBarang(i, Number(e.target.value))}
                      aria-label="Pilih barang"
                    >
                      <option value="">Pilih barang…</option>
                      {barang.map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.kode} · {x.nama}
                        </option>
                      ))}
                    </Select>
                  </td>
                  <td className="px-3 py-2">
                    <Input
                      type="number"
                      min={1}
                      mono
                      value={row.jumlah}
                      onChange={(e) =>
                        setBaris((prev) =>
                          prev.map((r, idx) =>
                            idx === i
                              ? { ...r, jumlah: e.target.value === '' ? '' : Number(e.target.value) }
                              : r,
                          ),
                        )
                      }
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Input
                      type="number"
                      min={0}
                      mono
                      value={row.hargaBeli}
                      onChange={(e) =>
                        setBaris((prev) =>
                          prev.map((r, idx) =>
                            idx === i
                              ? { ...r, hargaBeli: e.target.value === '' ? '' : Number(e.target.value) }
                              : r,
                          ),
                        )
                      }
                    />
                  </td>
                  <td className="num px-3 py-2 text-right font-semibold">
                    {rupiah(subtotal)}{' '}
                    {b ? (
                      <span className="text-ink-3">· {satuanLabel(b.satuan)}</span>
                    ) : null}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      className="text-ink-3 hover:text-danger"
                      onClick={() =>
                        setBaris((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== i) : prev))
                      }
                      aria-label="Hapus baris"
                    >
                      <Trash2 size={16} strokeWidth={1.75} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="flex items-center justify-between border-t border-line-soft px-4 py-3">
          <Button
            variant="ghost"
            type="button"
            onClick={() => setBaris((prev) => [...prev, barisKosong()])}
          >
            + Tambah baris
          </Button>
          <p className="text-[13px] text-ink-2">
            Total:{' '}
            <span className="num ml-1 text-[16px] font-semibold text-ink">{rupiah(total)}</span>
          </p>
        </div>
      </section>

      <div className="flex items-center justify-end gap-2">
        <Button variant="secondary" onClick={() => router.push('/barang-masuk')}>
          Batal
        </Button>
        <Button variant="primary" onClick={onSimpan} loading={saving}>
          Simpan barang masuk
        </Button>
      </div>
    </div>
  );
}
