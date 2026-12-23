# Data "hantu" dicegah di Rules

Admin/Manajer yang mengedit offline toko, kontrol, atau penyesuaian yang sudah dihapus HP lain
dulu membuat data itu muncul lagi, hanya berisi kolom yang diedit. Sekarang Rules menolak membuat
record baru tanpa `id` + `nama` (toko) atau `id` + `tokoId` (kontrol, penyesuaian).
Edit ke data yang sudah ada tidak berubah. `jurnalUmum` sudah terlindung sebelumnya.

## Yang harus dilakukan
Pasang Rules terbaru dari template (tombol Salin Rules atau `npm run setup`) di Firebase Console (Realtime Database -> Rules -> Publish). Tidak perlu build ulang untuk perbaikan ini.

Edit yang ditolak muncul di daftar perubahan ditolak pada HP tersebut; buang saja kalau datanya memang sudah dihapus.
Data hantu yang sudah terlanjur ada tidak dibersihkan otomatis.
