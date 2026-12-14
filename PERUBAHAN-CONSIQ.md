# Perubahan dari versi GWG ke ConsiQ

- Merek bawaan diganti menjadi ConsiQ (nama, tagline, footer, warna) di `appConfig.js`, `vite.config.js`, dan `index.html`. Tidak ada lagi tampilan GWG bila variabel merek tidak diisi.
- Logo, ikon PWA, ikon launcher Android, dan splash diganti dengan logo ConsiQ (`public/`, `resources/`, `android/.../res/`, `src/theme/logo.js`).
- Package Android bawaan menjadi `com.consiq.app`. Folder Java dipindahkan dan semua referensi disesuaikan.
- `android/app/google-services.json` milik proyek Firebase GWG dihapus dari repo. File ini dibuat saat build dari GitHub Secret.
- Workflow GitHub Actions: secret merek opsional (nama perusahaan, tagline, footer, warna, folder Cloudinary, mode kamera) kini diteruskan ke build; penggantian nama aplikasi Android diperbaiki karena pola lama tidak cocok dengan isi file; nama artifact dan keystore memakai ConsiQ.
- Skrip `npm run setup` membuat `.env`, Rules Firebase (dengan email Super Admin terisi), dan `.firebaserc`. `npm run rules` mempublikasikan Rules.
- `PANDUAN-SETUP.md` baru, dari awal sampai login pertama, termasuk langkah Rules dan Authorized domains yang sebelumnya tidak ada.
- Dokumentasi dirapikan: catatan pengembangan dipindah ke `docs/riwayat/`, README singkat baru, panduan pengguna memakai nama ConsiQ.
- Folder Cloudinary bawaan menjadi `consiq`.

Tidak diubah (sengaja): jalur data `gwg_data/...` di Firebase dan kunci penyimpanan lokal berawalan `gwg_`. Ini nama internal yang terikat ke Rules, dan tidak terlihat oleh pengguna.
