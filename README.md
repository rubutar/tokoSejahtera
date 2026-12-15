# Sejahtera Besi — Sistem Informasi Persediaan dan Penjualan

Aplikasi web pencatatan persediaan dan penjualan untuk Toko Sejahtera Besi, dengan peramalan Single Moving Average (n = 3 dan n = 5). Satu pengguna: Admin (pemilik toko).

Spesifikasi lengkap: `docs/PRD.md`, `docs/DESIGN_SYSTEM.md`, `docs/SMA.md`.

## Persiapan

1. Pastikan Node.js 20+ dan PostgreSQL 16 terpasang.
2. Salin environment:
   ```bash
   cp .env.example .env
   # ubah DATABASE_URL, SESSION_SECRET, ADMIN_USERNAME, ADMIN_PASSWORD
   ```
3. Install dan migrasi:
   ```bash
   npm install
   npx prisma migrate dev --name init
   npx prisma db seed
   ```
4. Jalankan dev server:
   ```bash
   npm run dev
   ```
5. Buka `http://localhost:3000/login` dan masuk dengan kredensial `ADMIN_*` di `.env`.

## Perintah lain

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Dev server Next.js |
| `npm run build && npm start` | Build dan jalankan produksi |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript `--noEmit` |
| `npm test` | Vitest (unit test SMA) |
| `npx prisma studio` | Jelajahi database |
| `npx prisma db seed` | Isi ulang data awal |

## Backup database

```bash
pg_dump "$DATABASE_URL" > backup-$(date +%F).sql
```

## Struktur folder

Lihat `CLAUDE.md` bagian **Struktur**.
