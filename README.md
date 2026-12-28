# ConsiQ: Consignment Management App

Smart Consignment Platform. Aplikasi manajemen konsinyasi untuk distributor dengan banyak sales, toko, dan wilayah: data toko dan rute, kontrol kunjungan, stok, rekap, bagi hasil, akuntansi, dan laporan pajak. Bisa dipakai tanpa sinyal di lapangan, dan dapat diberi nama, logo, serta warna klien tanpa mengubah kode.

Dibangun dengan React, Vite, Firebase Realtime Database, dan Capacitor (Android).

## Dua cara memakai

| Cara | Untuk | Panduan |
| --- | --- | --- |
| **Multi-klien** | Satu APK dan satu web untuk banyak perusahaan; pengguna memasukkan kode perusahaan | [`PANDUAN-MULTI-KLIEN.md`](PANDUAN-MULTI-KLIEN.md) |
| **Satu klien** | Web tersendiri untuk satu perusahaan, langsung ke halaman login | [`PANDUAN-SETUP.md`](PANDUAN-SETUP.md) |

Di kedua cara, tiap perusahaan memakai project Firebase sendiri. Pendaftaran perusahaan dilakukan oleh pengelola, bukan mandiri oleh pengguna.

## Dokumen

| Dokumen | Untuk |
| --- | --- |
| [`PANDUAN-MULTI-KLIEN.md`](PANDUAN-MULTI-KLIEN.md) | Menambah klien, secret, build APK, masalah umum |
| [`PANDUAN-SETUP.md`](PANDUAN-SETUP.md) | Setup satu klien dari awal |
| [`PANDUAN-PENGGUNAAN.md`](PANDUAN-PENGGUNAAN.md) | Pemakaian harian |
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

## Mengelola klien: lisensi langganan, Super Admin, toko terlewat

**Lisensi langganan.** Menu ☰ → **Lisensi Klien** (hanya Super Admin): perpanjang +30/+90 hari/+1 tahun, atur tanggal aktif dan masa tenggang (0–90 hari), pesan banner, **Nonaktifkan sekarang**, **Aktifkan kembali**. Data di `consiq_data/_license`.
- Setelah masa aktif dan tenggang lewat, semua pengguna klien **kecuali Super Admin** menjadi baca-saja (data tetap bisa dibaca dan diekspor; antrean offline yang ditolak tidak dibuang dan bisa dikirim ulang). Penegakan ada di **Firebase Rules** (jam server), jadi tidak bisa dilewati dari aplikasi.
- Prasyarat: **kamu memegang project Firebase klien** dan email Super Admin. Bila klien memegang project dan Rules-nya sendiri, ia bisa mengubah Rules dan fitur ini tidak bisa memaksa.
- Rules harus **dipasang ulang di setiap project klien** setelah update ini: buka Lisensi Klien → **Salin Rules terbaru**, lalu tempel dan Publish di Firebase Console (atau `npm run rules`). Tanpa itu panel menampilkan error saat menyimpan dan tidak ada yang diblokir. Tanpa node `_license`, aplikasi berjalan seperti biasa. Uji dulu di project percobaan sebelum dipakai di klien sungguhan.

**Super Admin tersembunyi.** Akun Super Admin tidak tampil bagi Admin/Manajer klien di tab Pengguna (tabel, hitungan, ekspor), daftar Pengguna Terhubung, maupun hitungan pengguna di Dashboard. Hanya penyamaran tampilan: baris tetap ada di database dan email Super Admin ikut terbundel di konfigurasi build, jadi bukan jaminan kerahasiaan.

**Toko terlewat di rute** *(Admin/Manajer, kartu di Dashboard + banner merah)*. Berbasis siklus wilayah yang sama dengan Rekap. Rute dianggap dikerjakan bila ≥50% toko rute itu yang belum selesai di siklus dikontrol hari itu (min. 2 toko); toko yang sudah dikontrol lebih awal di siklus (rute mana pun) tidak dihitung; alarm hilang sendiri setelah ada kontrol, termasuk status Toko Tutup. Perlu sales yang menginput sendiri agar akurat. Tanpa perubahan Rules. Aturan dan batasan lengkap: catatan perubahan di atas.

## Deploy

Web di-deploy lewat GitHub Actions (**Deploy ke Cloudflare**), otomatis saat ada push ke `main`. Perubahan yang hanya menyentuh `*.md`, `docs/`, atau `android/` tidak memicu deploy. Secret yang dibutuhkan ada di [`PANDUAN-MULTI-KLIEN.md`](PANDUAN-MULTI-KLIEN.md).
