# Lisensi langganan, sembunyikan Super Admin, alarm toko terlewat

Tiga fitur, bisa dipakai terpisah.

## 1. Saklar lisensi (butuh Rules terbaru di setiap project klien)
- Menu ☰ → Lisensi Klien (hanya Super Admin). Menulis `consiq_data/_license`: `status`, `aktifSampai`, `tenggangHari`, `batas`, `pesan`, `diubah`.
- Penegak: Firebase Rules membandingkan `_license/batas` dengan `now` server. 33 aturan tulis di bawah `shared` (kecuali `presence`) dan `_config/analitikToko` memuat syarat itu; Super Admin dikecualikan. `_license` hanya bisa ditulis email Super Admin.
- Tanpa node `_license` atau tanpa `batas`: tidak ada pembatasan.
- UI: banner peringatan (segera berakhir, masa tenggang, berakhir) dan mode baca-saja lewat guard Viewer. Antrean offline yang ditolak tetap tersimpan dan bisa dikirim ulang.
- Rules dibuat dari `firebase-rules/database.rules.template.json`; ambil versi terbaru lewat panel ("Salin Rules terbaru") atau `npm run rules`.
- Batas: butuh pemilik project Firebase klien = kamu. Presence, `_backups`, login, dan akses baca tidak dikunci.

## 2. Super Admin disembunyikan dari pengguna lain (hanya tampilan)
- Tab Pengguna (tabel, hitungan, ekspor), daftar Pengguna Terhubung, hitungan pengguna di Dashboard; pesan error saat mendaftarkan email Super Admin dibuat generik. Logika hapus/edit dan hitungan "Admin terakhir" tetap memakai data lengkap.

## 3. Toko terlewat di rute (hanya kode)
- `src/lib/tokoTerlewat.js` + `src/features/dashboard/TokoTerlewat.jsx`; banner di `App.jsx` untuk Admin/Manajer.
- Berbasis `computeSiklusSegmentsPerWilayah`. Rute dikerjakan bila ≥50% (`AMBANG_RUTE_DIKERJAKAN`) dan min. 2 toko dari yang belum selesai di siklus dikontrol pada hari itu. Terlewat = belum selesai di siklus, tidak dikontrol pada/sesudah hari itu. Jendela: hari ini + 3 hari.
- Batas: butuh input kontrol oleh sales sendiri agar akurat; sales yang melewati toko tanpa input apa pun di rute itu tidak terdeteksi; hanya tahun berjalan; notifikasi hanya di dalam aplikasi.

## Belum diuji
- Build Vite penuh dan tampilan visual; Rules diuji dengan evaluator lokal, bukan emulator Firebase.
