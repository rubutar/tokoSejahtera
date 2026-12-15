# Panduan Instalasi & Menjalankan Website Sejahtera Besi

Panduan ini berisi langkah-langkah untuk menginstal dan menjalankan aplikasi **Sejahtera Besi** di komputer Anda. Pilih bagian sesuai sistem operasi: **macOS** atau **Windows**.

---

## Daftar Isi

1. [Prasyarat](#1-prasyarat)
2. [Instalasi di macOS](#2-instalasi-di-macos)
3. [Instalasi di Windows](#3-instalasi-di-windows)
4. [Menjalankan Website](#4-menjalankan-website)
5. [Login Pertama Kali](#5-login-pertama-kali)
6. [Perintah Berguna](#6-perintah-berguna)
7. [Membuat `SESSION_SECRET`](#7-membuat-session_secret)
8. [Backup Database](#8-backup-database)
9. [Troubleshooting](#9-troubleshooting)

---

## 1. Prasyarat

Sebelum memulai, pastikan Anda memiliki:

- **Node.js versi 20 atau lebih baru** — https://nodejs.org (pilih versi **LTS**)
- **PostgreSQL versi 16** — https://www.postgresql.org/download
- **Folder proyek `sejahtera-besi`** sudah tersedia di komputer Anda

---

## 2. Instalasi di macOS

> **Catatan khusus macOS**: Saat Anda install PostgreSQL via **Homebrew** atau **Postgres.app**, PostgreSQL tidak membuat user bernama `postgres`. Sebagai gantinya, user database adalah **nama akun Mac Anda** (yang muncul saat menjalankan `whoami`). Panduan ini mengikuti cara tersebut — lebih sederhana dan tidak perlu password.

### 2.1 Install Node.js

**Opsi A — via installer:**
1. Buka https://nodejs.org
2. Download versi **LTS** untuk macOS
3. Jalankan installer dan ikuti petunjuknya

**Opsi B — via Homebrew (jika sudah terpasang):**
```bash
brew install node@20
```

Verifikasi:
```bash
node --version
npm --version
```

### 2.2 Install PostgreSQL

**Opsi A — via Postgres.app (paling mudah):**
1. Download dari https://postgresapp.com
2. Pindahkan ke folder **Applications**, lalu buka aplikasinya
3. Klik **Initialize** untuk membuat server database

**Opsi B — via Homebrew:**
```bash
brew install postgresql@16
brew services start postgresql@16
```

### 2.3 Cek Username Database Anda

Di Terminal, jalankan:
```bash
whoami
```

Catat hasilnya — misalnya `rudi`. Inilah **username database** Anda yang akan dipakai di `.env` nanti.

### 2.4 Buat Database

Di Terminal:
```bash
createdb sejahtera_besi
```

Database dibuat dengan user Mac Anda sebagai pemilik. Tidak perlu password.

### 2.5 Siapkan File `.env`

Masuk ke folder proyek, lalu salin file contoh:
```bash
cd /path/ke/sejahtera-besi
cp .env.example .env
```

Buka file `.env` dengan editor teks (misalnya **TextEdit** atau **VS Code**) dan ubah isinya:
```
DATABASE_URL="postgresql://USERNAME_MAC_ANDA@localhost:5432/sejahtera_besi?schema=public"
SESSION_SECRET="ketik-rahasia-acak-minimal-32-karakter-disini"
ADMIN_USERNAME="herdi"
ADMIN_PASSWORD="password-login-pilihan-anda"
```

Ganti:
- `USERNAME_MAC_ANDA` → hasil `whoami` (misalnya `rudi`). **Tanpa password**, langsung `@localhost`.
- `SESSION_SECRET` → lihat [Bagian 7](#7-membuat-session_secret) untuk cara membuatnya
- `ADMIN_PASSWORD` → password yang akan Anda pakai untuk login ke website

Contoh jadi:
```
DATABASE_URL="postgresql://rudi@localhost:5432/sejahtera_besi?schema=public"
SESSION_SECRET="k9Jx2vL8qM4nR7tY5wZ3bN6cH1pF0aD8eQ"
ADMIN_USERNAME="herdi"
ADMIN_PASSWORD="herdi12345"
```

### 2.6 Install Dependensi & Siapkan Database

Di Terminal, dari folder proyek, jalankan berurutan:
```bash
npm install
npx prisma migrate dev --name init
npx prisma db seed
```

Lanjut ke bagian [Menjalankan Website](#4-menjalankan-website).

---

## 3. Instalasi di Windows

### 3.1 Install Node.js

1. Buka https://nodejs.org
2. Download versi **LTS** untuk Windows (file `.msi`)
3. Jalankan installer, ikuti petunjuknya (gunakan opsi default)

Verifikasi — buka **Command Prompt** (cmd) atau **PowerShell**, lalu ketik:
```powershell
node --version
npm --version
```

### 3.2 Install PostgreSQL

1. Download dari https://www.postgresql.org/download/windows
2. Jalankan installer
3. Saat diminta password untuk user **postgres**, **catat password tersebut**
4. Port biarkan default: **5432**
5. Setelah selesai, PostgreSQL berjalan otomatis sebagai service Windows

### 3.3 Buat Database

Buka **pgAdmin 4** (ikut terpasang bersama PostgreSQL):
1. Di panel kiri, expand **Servers → PostgreSQL 16**
2. Masukkan password yang Anda catat tadi
3. Klik kanan **Databases → Create → Database**
4. Isi nama: `sejahtera_besi`, lalu klik **Save**

**Alternatif via Command Prompt:**
```powershell
psql -U postgres -c "CREATE DATABASE sejahtera_besi;"
```

### 3.4 Siapkan File `.env`

Buka **File Explorer**, masuk ke folder proyek `sejahtera-besi`. Salin file `.env.example` dan ganti namanya menjadi `.env`.

> Jika tidak kelihatan file `.env.example`, aktifkan **View → Show → File name extensions** di File Explorer.

Buka file `.env` dengan **Notepad** atau **VS Code**, ubah isinya:
```
DATABASE_URL="postgresql://postgres:PASSWORD_ANDA@localhost:5432/sejahtera_besi?schema=public"
SESSION_SECRET="ketik-rahasia-acak-minimal-32-karakter-disini"
ADMIN_USERNAME="herdi"
ADMIN_PASSWORD="password-login-pilihan-anda"
```

Ganti:
- `PASSWORD_ANDA` → password PostgreSQL yang Anda buat saat instalasi
- `SESSION_SECRET` → lihat [Bagian 7](#7-membuat-session_secret) untuk cara membuatnya
- `ADMIN_PASSWORD` → password untuk login ke website

### 3.5 Install Dependensi & Siapkan Database

Buka **Command Prompt** atau **PowerShell**, masuk ke folder proyek:
```powershell
cd C:\path\ke\sejahtera-besi
```

Jalankan berurutan:
```powershell
npm install
npx prisma migrate dev --name init
npx prisma db seed
```

---

## 4. Menjalankan Website

### Mode Produksi (disarankan untuk penggunaan harian)

Build terlebih dahulu (cukup sekali, atau setiap ada update kode):
```
npm run build
```

Jalankan website:
```
npm start
```

### Mode Development (untuk testing/pengembangan)

```
npm run dev
```

Setelah terminal menampilkan `Ready on http://localhost:3000`, buka browser (Chrome/Edge/Safari) ke:

**http://localhost:3000/login**

### Menghentikan Website

Di jendela terminal yang menjalankan server, tekan **Ctrl + C**.

---

## 5. Login Pertama Kali

Di halaman login, masukkan:
- **Username**: nilai dari `ADMIN_USERNAME` di file `.env` (default: `herdi`)
- **Password**: nilai dari `ADMIN_PASSWORD` di file `.env`

---

## 6. Perintah Berguna

Jalankan dari folder proyek via Terminal (Mac) atau Command Prompt (Windows):

| Perintah | Fungsi |
|---|---|
| `npm start` | Menjalankan website (mode produksi, setelah build) |
| `npm run dev` | Menjalankan website (mode development) |
| `npm run build` | Membangun versi produksi |
| `npx prisma studio` | Melihat & mengedit data database via browser |
| `npx prisma db seed` | Mengisi ulang data awal (hati-hati: menimpa data) |

---

## 7. Membuat `SESSION_SECRET`

`SESSION_SECRET` adalah teks rahasia acak minimal 32 karakter yang berfungsi mengenkripsi cookie sesi login. **Anda buat sekali** lalu simpan di `.env` — jangan ganti-ganti (jika diganti, semua user yang sedang login akan logout).

### macOS (Terminal)
```bash
openssl rand -base64 32
```

### Windows (PowerShell)
```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

### Cara Universal (Mac / Windows via Node.js)
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Contoh hasil:
```
k9Jx2vL8qM4nR7tY5wZ3bN6cH1pF0aD8eQ
```

Salin hasilnya ke `.env`:
```
SESSION_SECRET="k9Jx2vL8qM4nR7tY5wZ3bN6cH1pF0aD8eQ"
```

> **Jangan membagikan nilai ini** kepada siapa pun.

---

## 8. Backup Database

Lakukan backup rutin agar data aman.

### macOS
```bash
pg_dump sejahtera_besi > backup-$(date +%F).sql
```

### Windows (PowerShell)
```powershell
$tanggal = Get-Date -Format "yyyy-MM-dd"
pg_dump -U postgres sejahtera_besi > "backup-$tanggal.sql"
```

File backup akan disimpan di folder tempat Anda menjalankan perintah.

### Restore dari Backup

**macOS:**
```bash
psql sejahtera_besi < backup-2026-12-13.sql
```

**Windows:**
```powershell
psql -U postgres sejahtera_besi < backup-2026-12-13.sql
```

---

## 9. Troubleshooting

### Error: `command not found: node` / `npm`
Node.js belum terinstal atau terminal belum di-restart. Tutup terminal, buka lagi, atau install ulang Node.js.

### Error: `ECONNREFUSED` saat migrate/seed
PostgreSQL belum berjalan.
- **macOS (Postgres.app)**: buka aplikasi Postgres.app
- **macOS (Homebrew)**: jalankan `brew services start postgresql@16`
- **Windows**: buka **Services** (ketik di Start Menu), cari **postgresql-x64-16**, klik kanan → **Start**

### Error: `role "postgres" does not exist` (macOS)
Ini normal di macOS — karena Homebrew/Postgres.app tidak membuat user `postgres`. Solusi: pakai username Mac Anda. Jalankan `whoami`, lalu di `.env`:
```
DATABASE_URL="postgresql://HASIL_WHOAMI@localhost:5432/sejahtera_besi?schema=public"
```
Tanpa password.

### Error: `password authentication failed`
Password di `DATABASE_URL` pada file `.env` salah. Periksa dan sesuaikan dengan password PostgreSQL Anda. Jika pakai Mac (Homebrew/Postgres.app), hilangkan bagian password — cukup `postgresql://username@localhost:...`.

### Error: `User postgres was denied access on the database`
User tidak punya izin ke database/schema. Masuk ke psql lalu beri izin:
```bash
psql sejahtera_besi
```
```sql
GRANT ALL ON SCHEMA public TO CURRENT_USER;
ALTER SCHEMA public OWNER TO CURRENT_USER;
\q
```

### Error: `database "sejahtera_besi" does not exist`
Database belum dibuat. Ulangi langkah **Buat Database** di bagian 2.4 (Mac) atau 3.3 (Windows).

### Port 3000 sudah dipakai
Hentikan aplikasi lain yang memakai port 3000, atau jalankan dengan port lain:
```
npm start -- -p 3001
```
Lalu akses **http://localhost:3001/login**.

---

## Catatan Penting

- **Jangan membagikan file `.env`** kepada siapa pun — berisi password dan rahasia sesi.
- **Backup database rutin** (minimal mingguan) untuk menghindari kehilangan data.
- Website berjalan **lokal di komputer Anda**. Agar bisa diakses dari komputer lain di jaringan yang sama, hubungi developer untuk konfigurasi jaringan.
