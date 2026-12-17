# Istilah Menyesuaikan Bidang Bisnis

## Temuan audit (sebelum perubahan)
- Bidang Bisnis hanya mengganti istilah "Produk", ikon, dan contoh isian.
- Wilayah, Rute, Toko, Sales, Kontrol, Rekap, Bagi Hasil, dan "pcs" ditulis tetap di kode.
- Sinkron branding membandingkan JSON mentah. Urutan kunci dari server berbeda
  dengan lokal, sehingga aplikasi bisa reload sekali di tiap sesi baru (diperbaiki).

## Yang berubah
- Setup Aplikasi → Branding → **Istilah di Aplikasi**: 9 istilah bisa diganti.
- `src/config/istilah.js`: fungsi `L()` untuk teks tampilan. Data isian pengguna
  tidak ikut diganti.
- Istilah disimpan di `brand.istilah`, ikut sinkron lewat
  `consiq_data/_config/branding`. Firebase Rules tidak perlu diubah.
- Template impor Excel memakai istilah baru; header lama tetap diterima.
- Tanpa istilah kustom, tampilan sama seperti sebelumnya, kecuali bidang F&B
  dan Pertanian: kata "Produk" yang tadinya terlewat kini ikut jadi "Menu"/"Komoditas".

## Sengaja tetap memakai istilah bawaan
- Nama akun akuntansi dan kategori kas (dipakai sebagai kunci data).
- Catatan, riwayat, dan jurnal yang tersimpan di database.
- Setup Wizard, panduan, dan `public/restore-tool.html`.

## Cara menerapkan ke semua perangkat
Login sebagai **Super Admin**, isi istilah, lalu Simpan. Kalau disimpan akun lain,
perubahan hanya berlaku di perangkat itu.

## Untuk pengembang
Teks baru di layar yang menyebut istilah di atas dibungkus `L("...")` atau
L`... ${isian}`. Jangan membungkus nilai yang disimpan atau dibandingkan
(mis. role "Sales").
