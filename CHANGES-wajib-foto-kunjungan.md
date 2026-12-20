# Wajib foto kunjungan sales (20 Des 2026)

Porting dari GWG (Proyek-gwg). Sebelumnya fitur ini TIDAK ada di repo ConsiQ.

Saklar baru di Tab Pengguna (di bawah "Wajib tag lokasi"): **Wajib foto setiap kunjungan sales**.
Disimpan di `pengaturan/foto {wajib}`. Pengecualian per sales: checkbox **Bebaskan dari wajib foto kunjungan**
di Edit pengguna (`pengguna.bebasFoto`, hanya Admin yang bisa menyetel true).

Perilaku (Sales saja, saklar menyala, tidak dibebaskan):
- Tambah Kontrol: Simpan ditolak sampai minimal 1 dari 3 slot foto (toko/produk/etalase) terisi.
  Dicek SEBELUM mengambil GPS. Label "Foto Kunjungan" berubah merah + "(wajib, minimal 1 foto)".
- Edit Kontrol tidak diwajibkan. Penjualan Luar Rute tidak punya input foto, jadi tidak diwajibkan.
- Jika Cloudinary belum dikonfigurasi (`fotoAktif()` false) aturan otomatis tidak berlaku, supaya Sales tidak terkunci.

BATAS: pemeriksaan hanya di aplikasi. Foto diunggah belakangan lewat antrean offline, jadi Firebase Rules
tidak bisa memastikan foto ada saat kontrol disimpan.

WAJIB publikasikan Firebase Rules baru SEBELUM fitur dipakai (rules `pengguna` menolak field tak dikenal,
jadi menyimpan pengguna dengan `bebasFoto` gagal tanpa ini): `npm run rules`
(sumber: firebase-rules/database.rules.template.json dan database.rules.achfif.json).

File: BARU src/lib/wajibFoto.js, tests/wajib-foto.test.mjs
UBAH src/App.jsx, src/features/kontrol/TabKontrol.jsx, src/features/pengguna/TabPengguna.jsx,
src/components/FotoKunjungan.jsx, kedua file firebase-rules.

CATATAN: update berikutnya harus dibuat dari basis kode ConsiQ yang sudah memuat file di atas, supaya
fitur ini tidak tertimpa lagi seperti saat update Akuntansi.
