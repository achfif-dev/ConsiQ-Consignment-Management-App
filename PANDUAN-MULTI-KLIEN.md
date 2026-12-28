# Panduan Multi-klien

Satu APK dan satu web untuk banyak perusahaan. Pengguna memasukkan **kode perusahaan**, lalu aplikasi memakai project Firebase milik perusahaan itu.

## Susunan

| Bagian | Isi |
| --- | --- |
| Daftar klien | `public/klien/<kode>.json`, satu file per perusahaan |
| Database dan login | Satu project Firebase per perusahaan |
| Project induk | Project Firebase yang `google-services.json`-nya tertanam di APK. **Jangan diserahkan ke klien atau dihapus** |
| Web bersama | Worker Cloudflare `consiq-app` |
| APK | Dibangun dari **satu** GitHub Environment, selalu yang sama |

File klien dapat dibaca publik, termasuk email Super Admin. Jangan menaruh rahasia di dalamnya.

## Menambah klien (tanpa build APK)

Kode hanya huruf kecil, angka, dan tanda hubung (2–32 karakter). **Jangan ganti kode setelah ada data:** folder foto mengikuti kode.

1. Buat project Firebase untuk klien.
2. Aktifkan **Authentication → Google** dan **Realtime Database** (Singapore, Locked mode).
3. Di pengaturan Google Sign-in project klien, tambahkan **Web client ID project induk** ke *Safelist client IDs from external projects*.
4. Di **Authentication → Settings → Authorized domains**, tambahkan domain web `consiq-app`.
5. Di **IAM**, beri service account pemasang Rules peran **Firebase Realtime Database Admin**.
6. Salin `public/klien/contoh.json` menjadi `public/klien/<kode>.json`, isi `nama`, `superAdminEmail`, dan `firebase`. Commit ke `main`.
7. Jalankan **Actions → Pasang Rules semua klien**: mode `cek`, lalu `pasang`.
8. Deploy ulang web (**Deploy ke Cloudflare**, client `app`). APK membaca daftar klien dari web ini.
9. Masuk dengan kode baru, login sebagai Super Admin, dan uji satu transaksi.

## Secret

**Repository secrets**

| Nama | Isi |
| --- | --- |
| `ENV_APP` | `.env` web bersama: `VITE_MULTI_KLIEN=true` dan Cloudinary. `VITE_KLIEN_URL` tidak perlu |
| `ENV_<ID>` | `.env` web satu klien (mode lama). Jangan isi `VITE_MULTI_KLIEN` |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | Deploy web |
| `FIREBASE_SERVICE_ACCOUNT` | Kunci JSON pemasang Rules |

**Environment secrets untuk APK**

`ENV_FILE`, `GOOGLE_SERVICES_JSON_BASE64` (dari project induk), `RELEASE_KEYSTORE_BASE64`, `RELEASE_KEYSTORE_PASSWORD`, `RELEASE_KEY_ALIAS`, `RELEASE_KEY_PASSWORD`.

`ENV_FILE` dibuat dari `.env.example` lengkap, ditambah:

```
VITE_MULTI_KLIEN=true
VITE_KLIEN_URL=https://<worker-web-bersama>.workers.dev/klien
```

Tulis tanpa tanda petik dan tanpa `/` di akhir.

## Membangun APK

Actions → **Build APK multi-klien** → isi `client` dengan nama Environment pembangun APK (bukan `all`, bukan kode klien baru) → jenis `release`.

Build ulang hanya perlu jika **kode aplikasi**, `ENV_FILE`, atau `google-services.json` berubah.

## Jangan sampai terjadi

- **Keystore hilang atau diganti:** APK terpasang tidak bisa di-update. Simpan cadangan keystore dan password di luar GitHub.
- **Package diganti:** dianggap aplikasi baru oleh Android.
- **Alamat `VITE_KLIEN_URL` berubah:** APK lama tidak bisa mendaftarkan perusahaan baru.
- **Copot aplikasi saat masih ada antrean offline:** data yang belum terkirim hilang.
- **Repo dijadikan private di GitHub Free:** Environment secrets tidak bisa dipakai, sehingga build APK gagal.

## Perlu diketahui

- Konfigurasi klien disimpan di perangkat. Menghapus file klien **tidak** memutus perangkat yang sudah terpasang; gunakan menu **Lisensi Klien**.
- Jika konfigurasi Firebase klien berubah, pengguna harus **Ganti perusahaan** dan memasukkan kode lagi.

## Masalah umum

| Gejala | Periksa |
| --- | --- |
| "Kode perusahaan tidak ditemukan" untuk semua kode | `VITE_KLIEN_URL` salah atau mati |
| "Kode perusahaan tidak ditemukan" untuk satu kode | File klien belum ada, belum lengkap, atau web belum di-deploy ulang |
| "VITE_KLIEN_URL harus diawali https://" | Nama variabel tertulis dua kali, ada tanda petik, atau protokol hilang |
| Login Google gagal di APK untuk satu klien | Safelist client ID induk |
| Login Google gagal di APK untuk semua klien | SHA-1 keystore belum terdaftar di project induk |
| Login Google gagal di web | Authorized domains project klien |
