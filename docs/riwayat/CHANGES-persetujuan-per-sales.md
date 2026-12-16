# Saklar persetujuan per Sales

Tab **Pengguna** → edit Sales → centang **"Wajib persetujuan Admin/Manajer"** (default: aktif).
Hanya Admin yang bisa mengubahnya.

| | Aktif (default) | Nonaktif |
|---|---|---|
| Kontrol Bulanan, Penyesuaian/Koreksi Stok, Tarik Toko | menunggu (otomatis disetujui 24 jam) | langsung berlaku |
| Hapus catatan Kontrol lama | perlu persetujuan | tetap perlu persetujuan |

- Pengajuan yang sudah berstatus menunggu tidak ikut disetujui saat saklar dimatikan.
- Jurnal, piutang setoran, dan tagihan lama dari entri langsung diproses saat Admin/Manajer
  membuka aplikasi (tab Kontrol), karena Sales tidak punya izin menulisnya.
- Entri yang sudah disetujui hanya bisa diubah Admin/Manajer.
- Data: `pengguna/{id}/langsungDisetujui` (boolean).

## Wajib: publikasikan Firebase Rules baru SEBELUM aplikasi baru dipakai
Jalankan `npm run setup` lalu `npm run rules` (atau salin Rules dari aplikasi/Setup) untuk **setiap** project Firebase klien.
