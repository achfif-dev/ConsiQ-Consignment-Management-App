# ConsiQ: Consignment Management App

Smart Consignment Platform. Aplikasi manajemen konsinyasi untuk distributor dengan banyak sales, toko, dan wilayah: data toko dan rute, kontrol kunjungan, stok, rekap, bagi hasil, akuntansi, dan laporan pajak. Bisa dipakai tanpa sinyal di lapangan, dan dapat diberi nama, logo, serta warna klien tanpa mengubah kode.

Dibangun dengan React, Vite, Firebase Realtime Database, dan Capacitor (Android).

## Mulai cepat

1. Ikuti [`PANDUAN-SETUP.md`](PANDUAN-SETUP.md) (sekitar 30 menit).
2. Di intinya: buat project Firebase, jalankan `npm install` lalu `npm run setup`, pasang Rules, deploy ke Netlify.

## Dokumen

| Dokumen | Untuk |
| --- | --- |
| [`PANDUAN-SETUP.md`](PANDUAN-SETUP.md) | Setup dari awal, per klien |
| [`PANDUAN-PENGGUNAAN.md`](PANDUAN-PENGGUNAAN.md) | Pemakaian harian |
| [`SETUP-CAPACITOR.md`](SETUP-CAPACITOR.md) | Membuat APK Android |
| [`docs/README-TEKNIS.md`](docs/README-TEKNIS.md) | Detail teknis |
| [`docs/riwayat/`](docs/riwayat) | Catatan perubahan pengembangan |

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run setup` | Membuat `.env`, Rules Firebase, dan `.firebaserc` |
| `npm run rules` | Mempublikasikan Rules ke Firebase |
| `npm run dev` | Menjalankan lokal |
| `npm run build` | Build produksi |
| `npm test` | Menjalankan tes otomatis |

## Deploy ke Cloudflare (Workers Builds)

- Build command: `npm run build` · Deploy command: `npx wrangler deploy`
- Konfigurasi ada di `wrangler.jsonc` (nama Worker harus sama dengan di dashboard, aset = `dist/`, mode SPA). Tanpa file ini wrangler mencoba auto-konfigurasi dan gagal di Vite 5.
- Isi variabel `VITE_*` (lihat `.env.example`) di **Settings → Variables and Secrets → Build** pada dashboard Cloudflare. Tanpa `VITE_FIREBASE_*` aplikasi menampilkan Setup Wizard.
