# Panduan Setup ConsiQ dari Awal

> Panduan ini untuk **satu klien**. Untuk satu APK dan satu web bagi banyak perusahaan, ikuti [`PANDUAN-MULTI-KLIEN.md`](PANDUAN-MULTI-KLIEN.md).

Waktu: sekitar 30–45 menit untuk klien pertama, kurang dari 20 menit untuk klien berikutnya.
Biaya: semua layanan di bawah punya paket gratis yang cukup untuk usaha kecil sampai menengah.

Yang perlu disiapkan: akun Google (untuk Firebase), akun GitHub, akun Netlify (boleh masuk dengan GitHub), dan satu komputer dengan [Node.js](https://nodejs.org) versi 20 atau lebih baru. Node.js hanya dipakai sekali untuk menjalankan skrip setup.

Nama menu di Firebase, GitHub, dan Netlify kadang berubah sedikit. Bila ada tombol yang tidak persis sama, cari yang artinya paling dekat.

---

## Gambaran singkat

| Langkah | Apa yang dikerjakan | Wajib? |
| --- | --- | --- |
| 1 | Buat repo ConsiQ di GitHub | Ya |
| 2 | Buat project Firebase milik klien | Ya |
| 3 | Jalankan `npm run setup` | Ya |
| 4 | Pasang Rules Firebase | Ya, jangan dilewati |
| 5 | Deploy ke Netlify | Ya |
| 6 | Daftarkan alamat situs di Firebase | Ya |
| 7 | Login pertama | Ya |
| 8 | Isi data awal dan undang tim | Ya |
| 9 | Foto kunjungan, arsip Drive, APK | Opsional |

Satu klien memakai satu project Firebase sendiri. Jangan memakai satu project Firebase untuk dua klien, karena data mereka akan bercampur.

---

## Langkah 1. Buat repo di GitHub

1. Buat repository baru di GitHub, misalnya `consiq-app`. Pilih **Private**.
2. Unggah seluruh isi folder proyek ini ke repo itu.
3. Pastikan file `.env` dan `android/app/google-services.json` tidak ikut terunggah. Keduanya sudah masuk `.gitignore`.

Untuk klien kedua dan seterusnya Anda tidak perlu membuat repo baru bila hanya memakai versi web: cukup buat site Netlify baru dari repo yang sama (Langkah 5) dengan pengaturan klien itu. Repo terpisah per klien hanya perlu bila Anda membuat APK Android per klien.

## Langkah 2. Buat project Firebase

1. Buka [console.firebase.google.com](https://console.firebase.google.com), pilih **Create a project**, beri nama (misalnya nama perusahaan klien). Google Analytics boleh dimatikan.
2. Menu **Build → Authentication → Get started → Sign-in method → Google**. Aktifkan, pilih email dukungan, lalu **Save**.
3. Menu **Build → Realtime Database → Create Database**. Pilih lokasi **Singapore (asia-southeast1)** dan mode **Locked mode**.
4. Klik ikon roda gigi **Project settings → General → Your apps → ikon Web `</>`**. Beri nama aplikasi, lalu **Register app**.
5. Salin blok `firebaseConfig` yang muncul. Biarkan halaman ini terbuka atau simpan di catatan. Isi `databaseURL` hanya muncul bila Langkah 3 sudah dikerjakan lebih dulu.

## Langkah 3. Jalankan skrip setup

Di komputer, buka terminal di folder proyek:

```
npm install
npm run setup
```

Skrip akan bertanya:

1. Nama aplikasi, nama perusahaan klien, tagline, warna utama, dan warna aksen. Tekan Enter untuk memakai nilai bawaan ConsiQ.
2. **Email Super Admin**: akun Google pemilik. Akun ini otomatis menjadi Admin saat login pertama.
3. Tempel `firebaseConfig` dari Langkah 2, lalu ketik `END` di baris baru.
4. Opsional: package Android dan Cloudinary. Tekan Enter untuk melewatinya.

Hasilnya tiga file: `.env`, `firebase-rules/database.rules.json`, dan `.firebaserc`. Email Super Admin otomatis dimasukkan ke dalam Rules. Bila email Super Admin kelak diganti, jalankan skrip ini lagi dan pasang ulang Rules.

## Langkah 4. Pasang Rules Firebase (wajib)

Rules menentukan siapa boleh membaca dan menulis data. Tanpa Rules yang benar, data tidak bisa disimpan (mode locked) atau database terbuka untuk siapa pun (mode test).

**Cara A, lewat Console:** buka **Realtime Database → Rules**, hapus isi lama, tempel seluruh isi `firebase-rules/database.rules.json`, lalu klik **Publish**.

**Cara B, lewat terminal:**

```
npx firebase-tools login
npm run rules
```

Jangan memakai `database.rules.template.json` langsung. Berkas itu masih berisi tanda `__SUPER_ADMIN_EMAIL__` dan login pertama akan gagal.

## Langkah 5 (Vercel). Deploy ke Vercel

1. Di vercel.com pilih **Add New → Project**, impor repo ini (preset **Vite**).
2. **Settings → Environment Variables → Import .env**, tempel isi `.env` hasil Langkah 3.
3. **Deploy**. Setiap kali variabel diubah, lakukan **Redeploy**.
4. Daftarkan domain `nama-proyek.vercel.app` di Langkah 6.

**Tanpa terminal:** deploy dulu, buka situsnya, isi Setup Wizard. Di langkah terakhir salin **variabel environment** (untuk Vercel) dan **Rules** (untuk Firebase), lalu redeploy.

## Langkah 5 (alternatif). Deploy ke Netlify

1. Di [netlify.com](https://app.netlify.com), pilih **Add new site → Import an existing project → GitHub**, lalu pilih repo Anda.
2. Pengaturan build sudah terbaca dari `netlify.toml`: perintah `npm run build`, folder `dist`.
3. Sebelum deploy, buka **Site configuration → Environment variables**. Pilih **Import from a .env file**, lalu tempel isi `.env` hasil Langkah 3. Cara lain: masukkan variabelnya satu per satu.
4. Klik **Deploy**. Setelah selesai, Anda mendapat alamat seperti `nama-site.netlify.app`. Anda bisa mengganti namanya di **Site configuration → Change site name** atau memasang domain sendiri.

Untuk klien lain: buat site Netlify baru dari repo yang sama, lalu isi variabelnya dengan `.env` milik klien itu.

## Langkah 6. Daftarkan alamat situs di Firebase

Tanpa langkah ini, tombol login Google akan menolak dengan pesan domain tidak diizinkan.

1. Firebase Console → **Authentication → Settings → Authorized domains**.
2. Klik **Add domain**, isi alamat Netlify Anda (misalnya `nama-site.netlify.app`) dan domain sendiri bila ada.

## Langkah 7. Login pertama

1. Buka alamat situs dan pilih **Masuk dengan Google** memakai email Super Admin.
2. Anda otomatis menjadi Admin. Dashboard masih kosong, itu normal.
3. Ganti logo, warna, atau nama kapan saja lewat menu ☰ → **Setup Aplikasi (White Label)**. Perubahan tersinkron ke semua perangkat.

Bila yang muncul layar Setup Wizard, variabel `VITE_FIREBASE_*` belum terbaca. Periksa Langkah 5 dan deploy ulang.

## Langkah 8. Isi data awal dan undang tim

1. Isi berurutan: tab **Wilayah**, lalu **Rute**, lalu **Toko**, lalu **Produk**. Toko bisa juga diimpor dari Excel (tombol Import di tab Toko).
2. Minta anggota tim membuka alamat situs dan login sekali dengan akun Google masing-masing.
3. Di tab **Pengguna**, ubah peran mereka: Manajer, Sales, atau Viewer. Untuk Sales, isi **Wilayah Tugas** (wajib, bila kosong Sales tidak melihat data apa pun).
4. Cara pakai harian untuk tiap peran ada di panduan pengguna.

---

## Opsional

### Foto kunjungan (Cloudinary)

1. Daftar di cloudinary.com. Catat **Cloud name**.
2. Settings → Upload → Upload presets → Add. Atur **Signing mode = Unsigned**, folder `consiq`, format `jpg,png,webp`.
3. Isi `VITE_CLOUDINARY_CLOUD_NAME` dan `VITE_CLOUDINARY_UPLOAD_PRESET` di Netlify, lalu deploy ulang. Bila kosong, fitur foto tidak muncul.

### Arsip tahun lama ke Google Drive

Fitur ini baru berguna setelah data menumpuk bertahun-tahun, jadi boleh ditunda. Bila dipakai, aktifkan Google Drive API di Google Cloud project yang sama dengan Firebase, lalu ikuti catatan teknis di `docs/README-TEKNIS.md`.

### Aplikasi Android (APK)

Hanya bila klien menginginkan APK. Ringkasnya:

1. Firebase → Project settings → Your apps → **Add app → Android**. Package name harus sama dengan `VITE_APP_ID` di `.env` (bawaan `com.consiq.app`). Package name tidak boleh diganti setelah APK dirilis.
2. Unduh `google-services.json`, ubah ke base64, lalu simpan sebagai GitHub Secret `GOOGLE_SERVICES_JSON_BASE64`.
3. Simpan seluruh isi `.env` sebagai GitHub Secrets dengan nama yang sama persis dengan nama variabelnya (Settings → Secrets and variables → Actions).
4. Jalankan workflow **Build Android APK** di tab Actions.
5. Untuk APK rilis, jalankan **Generate Release Keystore** sekali, lalu **Release Build**. Tambahkan sidik jari SHA-1 dan SHA-256 keystore rilis di pengaturan app Android pada Firebase agar login Google berfungsi.

Detail lengkap ada di `SETUP-CAPACITOR.md`.

---

## Checklist per klien

- [ ] Project Firebase baru, Authentication Google aktif, Realtime Database dibuat
- [ ] `npm run setup` dijalankan dengan email Super Admin klien
- [ ] Rules dipublikasikan (Langkah 4)
- [ ] Site Netlify dibuat dengan environment variables klien
- [ ] Alamat situs ditambahkan di Authorized domains
- [ ] Login pertama berhasil dan peran Admin terbaca
- [ ] Data awal terisi, peran tim sudah diatur
- [ ] Bila ada APK: `VITE_APP_ID` final sebelum rilis pertama

## Masalah umum

| Gejala | Penyebab dan solusi |
| --- | --- |
| Login Google gagal, "unauthorized domain" | Alamat situs belum ada di Authorized domains (Langkah 6). |
| Layar Setup Wizard muncul padahal sudah setup | Environment variables belum terbaca. Periksa Netlify, lalu deploy ulang. |
| Login berhasil tetapi bukan Admin, atau "GAGAL disimpan, tidak ada izin" | Rules belum dipasang / masih versi lama / email berbeda. Klik **Salin Rules** pada peringatan merah di aplikasi, tempel di Firebase → Rules → Publish, lalu muat ulang. |
| Sales tidak melihat data apa pun | Wilayah Tugas belum diisi di tab Pengguna. |
| Nama atau logo lama masih tampil | Muat ulang paksa. Untuk ikon aplikasi di HP, hapus lalu pasang ulang. |
| Perubahan `.env` tidak berpengaruh di Netlify | Ubah variabel di Netlify, lalu **Trigger deploy**. Variabel hanya dibaca saat build. |

## Keamanan

- Jangan commit `.env`, `google-services.json`, atau keystore.
- Nilai `VITE_*` ikut tertanam di hasil build, jadi bukan rahasia sungguhan. Keamanan data ada pada Rules Firebase.
- Selama belum ada pengguna Admin, hanya email Super Admin yang bisa membuat Admin pertama. Pastikan email itu benar sebelum situs dibagikan.
