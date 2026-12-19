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
| [`docs/riwayat/CHANGES-lisensi-sembunyi-superadmin-toko-terlewat.md`](docs/riwayat/CHANGES-lisensi-sembunyi-superadmin-toko-terlewat.md) | Detail lisensi langganan, Super Admin tersembunyi, toko terlewat |

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run setup` | Membuat `.env`, Rules Firebase, dan `.firebaserc` |
| `npm run rules` | Mempublikasikan Rules ke Firebase |
| `npm run dev` | Menjalankan lokal |
| `npm run build` | Build produksi |
| `npm test` | Menjalankan tes otomatis |

## Mengelola klien: lisensi langganan, Super Admin, toko terlewat

**Lisensi langganan.** Menu ☰ → **Lisensi Klien** (hanya Super Admin): perpanjang +30/+90 hari/+1 tahun, atur tanggal aktif dan masa tenggang (0–90 hari), pesan banner, **Nonaktifkan sekarang**, **Aktifkan kembali**. Data di `consiq_data/_license`.
- Setelah masa aktif dan tenggang lewat, semua pengguna klien **kecuali Super Admin** menjadi baca-saja (data tetap bisa dibaca dan diekspor; antrean offline yang ditolak tidak dibuang dan bisa dikirim ulang). Penegakan ada di **Firebase Rules** (jam server), jadi tidak bisa dilewati dari aplikasi.
- Prasyarat: **kamu memegang project Firebase klien** dan email Super Admin. Bila klien memegang project dan Rules-nya sendiri, ia bisa mengubah Rules dan fitur ini tidak bisa memaksa.
- Rules harus **dipasang ulang di setiap project klien** setelah update ini: buka Lisensi Klien → **Salin Rules terbaru**, lalu tempel dan Publish di Firebase Console (atau `npm run rules`). Tanpa itu panel menampilkan error saat menyimpan dan tidak ada yang diblokir. Tanpa node `_license`, aplikasi berjalan seperti biasa. Uji dulu di project percobaan sebelum dipakai di klien sungguhan.

**Super Admin tersembunyi.** Akun Super Admin tidak tampil bagi Admin/Manajer klien di tab Pengguna (tabel, hitungan, ekspor), daftar Pengguna Terhubung, maupun hitungan pengguna di Dashboard. Hanya penyamaran tampilan: baris tetap ada di database dan email Super Admin ikut terbundel di konfigurasi build, jadi bukan jaminan kerahasiaan.

**Toko terlewat di rute** *(Admin/Manajer, kartu di Dashboard + banner merah)*. Berbasis siklus wilayah yang sama dengan Rekap. Rute dianggap dikerjakan bila ≥50% toko rute itu yang belum selesai di siklus dikontrol hari itu (min. 2 toko); toko yang sudah dikontrol lebih awal di siklus (rute mana pun) tidak dihitung; alarm hilang sendiri setelah ada kontrol, termasuk status Toko Tutup. Perlu sales yang menginput sendiri agar akurat. Tanpa perubahan Rules. Aturan dan batasan lengkap: catatan perubahan di atas.

## Deploy ke Cloudflare (Workers Builds)

- Build command: `npm run build` · Deploy command: `npx wrangler deploy`
- Konfigurasi ada di `wrangler.jsonc` (nama Worker harus sama dengan di dashboard, aset = `dist/`, mode SPA). Tanpa file ini wrangler mencoba auto-konfigurasi dan gagal di Vite 5.
- Isi variabel `VITE_*` (lihat `.env.example`) di **Settings → Variables and Secrets → Build** pada dashboard Cloudflare. Tanpa `VITE_FIREBASE_*` aplikasi menampilkan Setup Wizard.
