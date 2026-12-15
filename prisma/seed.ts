import { PrismaClient, Satuan, JenisMutasi } from '@prisma/client';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';

const db = new PrismaClient();

function readCsv(file: string): Record<string, string>[] {
  const raw = fs.readFileSync(file, 'utf8').trim();
  const lines = raw.split(/\r?\n/);
  const header = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const cols = parseCsvLine(line);
    const row: Record<string, string> = {};
    header.forEach((h, i) => (row[h] = cols[i] ?? ''));
    return row;
  });
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (inQ && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQ = !inQ;
      }
    } else if (c === ',' && !inQ) {
      out.push(cur);
      cur = '';
    } else {
      cur += c;
    }
  }
  out.push(cur);
  return out;
}

function satuanFrom(raw: string): Satuan {
  const s = raw.toLowerCase();
  const map: Record<string, Satuan> = {
    sak: 'sak',
    batang: 'batang',
    lembar: 'lembar',
    dus: 'dus',
    m2: 'm2',
    m3: 'm3',
    kg: 'kg',
    rol: 'rol',
    galon: 'galon',
    pail: 'pail',
    buah: 'buah',
  };
  const v = map[s];
  if (!v) throw new Error(`Satuan tidak dikenal: ${raw}`);
  return v;
}

async function main() {
  const dir = path.resolve(__dirname, 'seed-data');

  // Admin
  const username = process.env.ADMIN_USERNAME ?? 'herdi';
  const password = process.env.ADMIN_PASSWORD ?? 'rahasia12345';
  const passwordHash = await bcrypt.hash(password, 10);
  await db.user.upsert({
    where: { username },
    update: { passwordHash, namaLengkap: 'Herdi Surjana' },
    create: { username, passwordHash, namaLengkap: 'Herdi Surjana' },
  });

  // Kategori
  const kategoriRows = readCsv(path.join(dir, 'kategori.csv'));
  for (const k of kategoriRows) {
    await db.kategori.upsert({
      where: { nama: k.nama },
      update: { keterangan: k.keterangan || null },
      create: { nama: k.nama, keterangan: k.keterangan || null },
    });
  }

  // Supplier
  const supplierRows = readCsv(path.join(dir, 'supplier.csv'));
  for (const s of supplierRows) {
    const existing = await db.supplier.findFirst({ where: { nama: s.nama } });
    if (existing) continue;
    await db.supplier.create({
      data: {
        nama: s.nama,
        telepon: s.telepon || null,
        alamat: s.alamat || null,
      },
    });
  }

  // Barang + SALDO_AWAL
  const barangRows = readCsv(path.join(dir, 'barang.csv'));
  for (const b of barangRows) {
    const kategori = await db.kategori.findUnique({ where: { nama: b.kategori } });
    if (!kategori) throw new Error(`Kategori ${b.kategori} tidak ditemukan`);
    const stokAwal = Number(b.stok_awal);
    const existing = await db.barang.findUnique({ where: { kode: b.kode } });
    const barang = existing
      ? await db.barang.update({
          where: { id: existing.id },
          data: {
            nama: b.nama,
            kategoriId: kategori.id,
            satuan: satuanFrom(b.satuan),
            hargaBeli: Number(b.harga_beli),
            hargaJual: Number(b.harga_jual),
            stokMinimum: Number(b.stok_minimum),
          },
        })
      : await db.barang.create({
          data: {
            kode: b.kode,
            nama: b.nama,
            kategoriId: kategori.id,
            satuan: satuanFrom(b.satuan),
            hargaBeli: Number(b.harga_beli),
            hargaJual: Number(b.harga_jual),
            stok: stokAwal,
            stokMinimum: Number(b.stok_minimum),
          },
        });

    if (!existing && stokAwal > 0) {
      await db.mutasiStok.create({
        data: {
          barangId: barang.id,
          tanggal: new Date(),
          jenis: JenisMutasi.SALDO_AWAL,
          jumlah: stokAwal,
          stokSesudah: stokAwal,
          referensi: 'Saldo awal seed',
        },
      });
    }
  }

  // Penjualan historis
  const histRows = readCsv(path.join(dir, 'penjualan_bulanan.csv'));
  for (const h of histRows) {
    const barang = await db.barang.findUnique({ where: { kode: h.kode_barang } });
    if (!barang) continue;
    await db.penjualanHistoris.upsert({
      where: {
        barangId_periode: { barangId: barang.id, periode: h.periode },
      },
      update: { jumlah: Number(h.jumlah_terjual) },
      create: {
        barangId: barang.id,
        periode: h.periode,
        jumlah: Number(h.jumlah_terjual),
        sumber: 'KAGGLE',
      },
    });
  }

  // eslint-disable-next-line no-console
  console.log('Seed selesai.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
