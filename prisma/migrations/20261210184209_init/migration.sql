-- CreateEnum
CREATE TYPE "Satuan" AS ENUM ('sak', 'batang', 'lembar', 'dus', 'm2', 'm3', 'kg', 'rol', 'galon', 'pail', 'buah');

-- CreateEnum
CREATE TYPE "JenisMutasi" AS ENUM ('SALDO_AWAL', 'MASUK', 'KELUAR', 'PENYESUAIAN', 'BATAL_MASUK');

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "namaLengkap" TEXT NOT NULL,
    "gagalLogin" INTEGER NOT NULL DEFAULT 0,
    "terkunciSampai" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Kategori" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "keterangan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Kategori_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Barang" (
    "id" SERIAL NOT NULL,
    "kode" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "kategoriId" INTEGER NOT NULL,
    "satuan" "Satuan" NOT NULL,
    "hargaBeli" INTEGER NOT NULL,
    "hargaJual" INTEGER NOT NULL,
    "stok" INTEGER NOT NULL DEFAULT 0,
    "stokMinimum" INTEGER NOT NULL DEFAULT 0,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Barang_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Supplier" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "telepon" TEXT,
    "alamat" TEXT,
    "catatan" TEXT,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Supplier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BarangMasuk" (
    "id" SERIAL NOT NULL,
    "nomor" TEXT NOT NULL,
    "tanggal" DATE NOT NULL,
    "supplierId" INTEGER NOT NULL,
    "noFaktur" TEXT,
    "catatan" TEXT,
    "dibatalkan" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BarangMasuk_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BarangMasukItem" (
    "id" SERIAL NOT NULL,
    "barangMasukId" INTEGER NOT NULL,
    "barangId" INTEGER NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "hargaBeli" INTEGER NOT NULL,

    CONSTRAINT "BarangMasukItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RekapPenjualan" (
    "id" SERIAL NOT NULL,
    "tanggal" DATE NOT NULL,
    "barangId" INTEGER NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "hargaJual" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RekapPenjualan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MutasiStok" (
    "id" SERIAL NOT NULL,
    "barangId" INTEGER NOT NULL,
    "tanggal" DATE NOT NULL,
    "jenis" "JenisMutasi" NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "stokSesudah" INTEGER NOT NULL,
    "referensi" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MutasiStok_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PenjualanHistoris" (
    "id" SERIAL NOT NULL,
    "barangId" INTEGER NOT NULL,
    "periode" TEXT NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "sumber" TEXT NOT NULL DEFAULT 'KAGGLE',

    CONSTRAINT "PenjualanHistoris_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Kategori_nama_key" ON "Kategori"("nama");

-- CreateIndex
CREATE UNIQUE INDEX "Barang_kode_key" ON "Barang"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "Barang_nama_key" ON "Barang"("nama");

-- CreateIndex
CREATE INDEX "Barang_kategoriId_idx" ON "Barang"("kategoriId");

-- CreateIndex
CREATE UNIQUE INDEX "BarangMasuk_nomor_key" ON "BarangMasuk"("nomor");

-- CreateIndex
CREATE INDEX "BarangMasuk_tanggal_idx" ON "BarangMasuk"("tanggal");

-- CreateIndex
CREATE UNIQUE INDEX "BarangMasukItem_barangMasukId_barangId_key" ON "BarangMasukItem"("barangMasukId", "barangId");

-- CreateIndex
CREATE INDEX "RekapPenjualan_barangId_tanggal_idx" ON "RekapPenjualan"("barangId", "tanggal");

-- CreateIndex
CREATE UNIQUE INDEX "RekapPenjualan_tanggal_barangId_key" ON "RekapPenjualan"("tanggal", "barangId");

-- CreateIndex
CREATE INDEX "MutasiStok_barangId_tanggal_idx" ON "MutasiStok"("barangId", "tanggal");

-- CreateIndex
CREATE UNIQUE INDEX "PenjualanHistoris_barangId_periode_key" ON "PenjualanHistoris"("barangId", "periode");

-- AddForeignKey
ALTER TABLE "Barang" ADD CONSTRAINT "Barang_kategoriId_fkey" FOREIGN KEY ("kategoriId") REFERENCES "Kategori"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BarangMasuk" ADD CONSTRAINT "BarangMasuk_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BarangMasukItem" ADD CONSTRAINT "BarangMasukItem_barangMasukId_fkey" FOREIGN KEY ("barangMasukId") REFERENCES "BarangMasuk"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BarangMasukItem" ADD CONSTRAINT "BarangMasukItem_barangId_fkey" FOREIGN KEY ("barangId") REFERENCES "Barang"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RekapPenjualan" ADD CONSTRAINT "RekapPenjualan_barangId_fkey" FOREIGN KEY ("barangId") REFERENCES "Barang"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MutasiStok" ADD CONSTRAINT "MutasiStok_barangId_fkey" FOREIGN KEY ("barangId") REFERENCES "Barang"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PenjualanHistoris" ADD CONSTRAINT "PenjualanHistoris_barangId_fkey" FOREIGN KEY ("barangId") REFERENCES "Barang"("id") ON DELETE CASCADE ON UPDATE CASCADE;
