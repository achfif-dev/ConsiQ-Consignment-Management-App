# Lindungi Super Admin dan backup

## Berubah
- Baris pengguna dan status blokir Super Admin hanya bisa diubah Super Admin.
- Backup yang sudah lengkap tidak bisa ditimpa. Admin/Manajer baru bisa menghapusnya setelah 3 hari.
- `_backups` tidak bisa dihapus sekaligus.
- Backup manual, sebelum-reset, dan sebelum-restore memakai kunci berisi jam. Backup harian dilewati bila hari itu sudah ada.

## Urutan pasang
1. Unggah file ke GitHub, tunggu deploy selesai.
2. Tiap klien: menu ☰ → Lisensi Klien → Salin Rules → tempel di Firebase → Publish.

## Batasan
- Backup lama (tanpa jam server) tidak bisa ditimpa, tetapi masih bisa dihapus Admin.
- Backup berumur lebih dari 3 hari tetap bisa dihapus Admin. Simpan salinan di luar database klien.

## Letak file
- src/lib/rulesBuilder.js
- src/lib/backupRestore.js
- src/hooks/useDB.js
- firebase-rules/database.rules.template.json
- firebase-rules/database.rules.achfif.json
- tests/rules-lindungi-superadmin.test.mjs
