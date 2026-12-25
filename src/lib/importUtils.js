import { saveWorkbookNative } from "./fileSave";
import { CATATAN_STATUS } from "../theme/tokens";
import { loadAppConfig } from "../config/appConfig";
import { sortProdukByUrutan, tglLokal } from "./format";
import { L, produkLbl } from "../config/istilah";

const BRAND_NAME = loadAppConfig().brand.companyName;

export async function downloadTokoTemplate(db) {
  const XLSX = await import("xlsx");
  try {
    const produkAktif = sortProdukByUrutan((db.produk||[]).filter(p=>p.aktif!==false));
    const header = [L("Nama Toko*"), L("Rute*"), "Status", "Catatan", ...produkAktif.map(p=>`Jual: ${p.nama}`), ...produkAktif.map(p=>`Stok: ${p.nama}`)];
    const sample = [L("Toko Barokah"), (db.rute||[])[0]?.nama || L("Rute Utara A"), "Aktif", "",
      ...produkAktif.map(()=>"Ya"), ...produkAktif.map(()=>0)];
    const ws = XLSX.utils.aoa_to_sheet([header, sample]);
    ws["!cols"] = header.map(h=>({ wch: Math.max(String(h).length+2, 14) }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, L("Template Toko"));

    const ruteList = (db.rute||[]).map(r=>{
      const w = (db.wilayah||[]).find(x=>x.id===r.wilayahId);
      return [r.nama, w?.nama||"—"];
    });
    const infoWs = XLSX.utils.aoa_to_sheet([
      [`${BRAND_NAME} - Super App`],
      [L("PETUNJUK IMPORT DATA TOKO")],
      ["1. Kolom bertanda * wajib diisi."],
      [L("2. Kolom 'Rute' harus sama persis (tidak case-sensitive) dengan nama rute yang sudah ada di Master Rute.")],
      ["3. Kolom 'Status' isi salah satu: Aktif / Non-Aktif / Baru (default Aktif jika kosong)."],
      [L`4. Kolom 'Jual: <produk>' isi Ya / Tidak untuk menandai ${produkLbl} yang dijual toko tersebut.`],
      [L`5. Kolom 'Stok: <produk>' isi angka stok awal untuk masing-masing ${produkLbl} di toko tersebut (boleh dikosongkan, default 0).`],
      [L("6. Jangan mengubah urutan atau nama header kolom pada sheet 'Template Toko'.")],
      [L("7. Tambahkan satu baris untuk setiap toko, mulai dari baris ke-2.")],
      [""],
      [L("Daftar Rute & Wilayah yang tersedia saat ini:")],
      [L("Nama Rute"), L("Wilayah")],
      ...ruteList,
    ]);
    infoWs["!cols"] = [{ wch: 28 }, { wch: 22 }];
    XLSX.utils.book_append_sheet(wb, infoWs, "Petunjuk");

    await saveWorkbookNative(wb, "template_import_toko.xlsx");
  } catch(e) {
    alert("Gagal membuat template: " + e.message);
  }
}

export async function downloadKontrolTemplate(db) {
  const XLSX = await import("xlsx");
  try {
    const produkAktif = sortProdukByUrutan((db.produk||[]).filter(p=>p.aktif!==false));
    const header = [L("Toko*"), "Tanggal* (YYYY-MM-DD)", "Status Kunjungan", "Catatan",
      ...produkAktif.flatMap(p=>[`Stok Awal: ${p.nama}`, `Terjual: ${p.nama}`, `Bonus: ${p.nama}`, `Rusak: ${p.nama}`]), L("Kode Toko")];
    const contoh = (db.toko||[]).find(t=>t.status==="Aktif");
    const sample = [contoh?.nama || L("Toko Barokah"),
      tglLokal(), "", "",
      ...produkAktif.flatMap(()=>[0,0,0,0]), contoh?.kode || ""];
    const ws = XLSX.utils.aoa_to_sheet([header, sample]);
    ws["!cols"] = header.map(h=>({ wch: Math.max(String(h).length+2, 14) }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, L("Template Kontrol"));

    const tokoList = (db.toko||[]).filter(t=>t.status==="Aktif").map(t=>{
      const rute = (db.rute||[]).find(r=>r.id===t.ruteId);
      return [t.nama, rute?.nama||"—", t.kode||""];
    });
    const statusOpts = Object.values(CATATAN_STATUS).map(c=>c.label);
    const infoWs = XLSX.utils.aoa_to_sheet([
      [`${BRAND_NAME} - Super App`],
      [L("PETUNJUK IMPORT KONTROL BULANAN")],
      ["1. Kolom bertanda * wajib diisi."],
      [L("2. Kolom 'Toko' harus sama persis (tidak case-sensitive) dengan Nama Toko di Master Toko.")],
      ["3. Kolom 'Tanggal' format YYYY-MM-DD, contoh: 2026-06-28."],
      [`4. Kolom 'Status Kunjungan': WAJIB diisi jika tidak ada ${produkLbl} yang terjual. OPSIONAL jika ada penjualan (untuk catatan tambahan). Pilihan: ` + statusOpts.join(", ") + "."],
      [L("5. Jika salah satu kolom 'Terjual: <produk>' lebih dari 0, status kunjungan otomatis Terjual dan boleh dikosongkan.")],
      ["6. Kolom 'Catatan' hanya dipakai jika Status Kunjungan diisi 'Isi Manual'."],
      [L("7. Jangan mengubah urutan atau nama header kolom pada sheet 'Template Kontrol'.")],
      [L("8. Tambahkan satu baris untuk setiap kunjungan kontrol, mulai dari baris ke-2.")],
      [""],
      ["9. Kolom 'Kode Toko' wajib diisi jika ada lebih dari satu toko dengan nama yang sama."],
      [L("Daftar Toko Aktif yang tersedia saat ini:")],
      [L("Nama Toko"), L("Rute"), L("Kode Toko")],
      ...tokoList,
    ]);
    infoWs["!cols"] = [{ wch: 28 }, { wch: 22 }];
    XLSX.utils.book_append_sheet(wb, infoWs, "Petunjuk");

    await saveWorkbookNative(wb, "template_import_kontrol.xlsx");
  } catch(e) {
    alert("Gagal membuat template: " + e.message);
  }
}

// Hook dipakai oleh menu dropdown (ImportMenu, ExportMenu, dll) supaya
// posisinya selalu terkunci di dalam layar. Sebelumnya dropdown memakai
// `position:absolute; right:0` relatif ke tombolnya sendiri — di HP, jika
// tombol berada dekat sisi kiri, dropdown (lebar ~230px) akan terdorong ke
// kiri hingga keluar layar dan terlihat terpotong. Hook ini mengukur posisi
// tombol saat menu dibuka lalu menghitung `left` yang di-clamp supaya
// seluruh dropdown selalu terlihat penuh, di layar seukuran apa pun.
