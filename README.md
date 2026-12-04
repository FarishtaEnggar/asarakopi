# Asara Kopi

Toko online satu merek untuk kopi siap minum. Dibangun dengan Next.js (App Router),
Tailwind CSS, dan SQLite.

**Live:** https://farishtaenggar.biz.id/kopi
**Admin:** https://farishtaenggar.biz.id/kopi/admin

## Menjalankan lokal

```bash
npm install
cp .env.example .env.local   # isi AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run seed                 # database + admin + produk contoh
npm run dev                  # http://localhost:3000
```

Jika `ADMIN_PASSWORD` tidak diisi saat seed, skrip membuat kata sandi acak dan
menampilkannya di terminal. Tidak ada kata sandi bawaan di repository ini.

Panel admin: `/admin`.

Build produksi:

```bash
npm run build
npm run start
```

## Standalone

`next.config.ts` memakai `output: "standalone"`. Setelah build:

```bash
npm run build
npm run standalone
node .next/standalone/server.js
```

`npm run standalone` menyalin `public`, aset statis, dan `lib/schema.sql` ke folder
standalone. Lokasi data bisa diatur dengan `DATA_DIR` (default `./data`).

Jika build dijalankan dengan `NEXT_PUBLIC_BASE_PATH=/kopi`, aplikasi disajikan di
sub-path `/kopi` (juga saat runtime). Tanpa variabel itu, aplikasi berjalan di root.

## Docker

```bash
cp .env.example .env.production
docker compose up --build -d
```

Data tersimpan di volume `./data` (database SQLite dan bukti pembayaran).

## Deploy otomatis

Workflow `.github/workflows/deploy.yml` berjalan setiap push ke `main`:

1. install, build, dan typecheck;
2. membangun image Docker dengan `NEXT_PUBLIC_BASE_PATH=/kopi`;
3. mendorong image ke `ghcr.io/farishtaenggar/asarakopi` dengan tag `latest`,
   `sha-<commit>`, dan `<commit>`.

Di server Portainer:

- Stack **Toko Online** (Git: `docker-compose.portainer.yml`) menjalankan container
  `asara-kopi` dari image GHCR, volume `asara_data`, dan network `edge`.
- Portainer stack webhook + stack **Toko Online Autodeploy** (container
  `toko-online-autodeploy`) memeriksa commit `main` setiap 180 detik. Begitu image
  `sha-<commit>` tersedia, poller memanggil webhook dan Portainer melakukan redeploy.
- Caddy merutekan `farishtaenggar.biz.id/kopi` ke `asara-kopi:3000`.

Artinya setiap commit ke `main` akan otomatis dibangun dan digulirkan ke server,
tanpa build di server. Rahasia deployment hanya disimpan di environment stack
Portainer, bukan di repository.

## Alur pesanan

1. Pelanggan daftar/masuk (email + kata sandi).
2. Pilih varian, masukkan keranjang, checkout dengan alamat.
3. Status awal: **Menunggu konfirmasi ongkir**.
4. Admin mengisi kurir + ongkir → total dan batas bayar muncul.
5. Pelanggan transfer/QRIS, lalu unggah bukti di halaman pesanan.
6. Admin verifikasi (atau minta unggah ulang).
7. Admin proses → kirim + nomor resi.
8. Pelanggan menekan **“Saya sudah menerima pesanan”** → status **Selesai**.
9. Pesanan yang lewat batas bayar otomatis kedaluwarsa dan stok dikembalikan.

Status pesanan pelanggan diperbarui otomatis lewat SSE (Server-Sent Events):
halaman pesanan membaca perubahan database setiap 2 detik dan menyegarkan
tampilan tanpa reload. Daftar/dashboard admin juga diperbarui otomatis.

## Penyimpanan

- Database: `data/asara.db` (SQLite, WAL).
- Unggahan: `data/uploads/` (foto produk & bukti pembayaran).
- Bukti pembayaran hanya bisa diakses pemilik pesanan atau admin lewat
  `/api/files/[nama]`.

Cadangkan folder `data/` secara berkala. Folder ini diabaikan Git.

## Pengaturan toko

Diubah dari `/admin/settings`: identitas toko, tagline, lokasi, WhatsApp, Instagram,
rekening, info QRIS, batas waktu pembayaran, dan catatan pengiriman.

## Catatan teknis

- `.npmrc` menambahkan `--experimental-require-module` agar Tailwind 4 dapat dimuat
  pada Node 22.11. Node 22.12+ tidak memerlukannya.
- `better-sqlite3` dipatok ke `11.10.0` karena versi 13 gagal dimuat pada Node 22.11.
- Ongkir dikonfirmasi admin secara manual; belum ada integrasi kurir.
- Penyelesaian pesanan dilakukan pelanggan setelah menerima barang; admin hanya
  mengubah status sampai **Dikirim**.
- WhatsApp hanya untuk bantuan, bukan kanal pemesanan.
- QRIS masih berupa informasi teks; belum ada unggah gambar QRIS.
- Belum ada reset kata sandi atau verifikasi email.
