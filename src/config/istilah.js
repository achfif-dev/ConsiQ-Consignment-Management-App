// ─────────────────────────────────────────────
//  ISTILAH — nama menu & label yang bisa disesuaikan per bidang bisnis
// ─────────────────────────────────────────────
// Yang berubah HANYA teks tampilan. Nama koleksi database, nilai role
// ("Sales"), nama akun/kategori kas, dan riwayat yang tersimpan tidak disentuh.
//
// Cara pakai di kode:
//   L("Master Toko")              → "Master Outlet"
//   L`Hapus toko "${t.nama}"?`    → nama toko (data) TIDAK ikut diganti
//
// Dibaca sekali saat startup, sama seperti theme/tokens.js — Setup Wizard
// me-reload halaman setelah menyimpan.
import { loadAppConfig, getBusinessProfile, ISTILAH_KEYS, bersihkanIstilah } from "./appConfig";

export function buatPenerjemah(brand) {
  const profil = getBusinessProfile(brand);
  const ganti = {};
  ISTILAH_KEYS.forEach(({ key, baku }) => {
    const nilai = bersihkanIstilah(brand?.istilah?.[key]).trim() || (key === "produk" ? profil.produk : "");
    if (nilai && nilai !== baku) ganti[baku.toLowerCase()] = nilai;
  });
  const kunci = Object.keys(ganti);
  if (!kunci.length) return (teks) => teks;

  // Satu kali lintasan, supaya hasil penggantian tidak diganti lagi
  // (mis. saat "Rute" diisi "Wilayah").
  const pola = new RegExp(`\\b(${kunci.join("|")})\\b`, "gi");
  return (teks) => teks.replace(pola, (asli) => {
    const baru = ganti[asli.toLowerCase()];
    if (asli === asli.toLowerCase()) return baru.toLowerCase();
    if (asli.length > 1 && asli === asli.toUpperCase()) return baru.toUpperCase();
    return baru.charAt(0).toUpperCase() + baru.slice(1);
  });
}

const terjemah = buatPenerjemah(loadAppConfig().brand);

export function L(teks, ...nilai) {
  if (Array.isArray(teks)) {
    // Tagged template: hanya bagian teks tetap yang diganti, bukan ${isian}.
    return teks.reduce((hasil, bagian, i) => hasil + terjemah(bagian) + (i < nilai.length ? String(nilai[i]) : ""), "");
  }
  return typeof teks === "string" ? terjemah(teks) : teks;
}

export const PRODUK_LBL = L("Produk");
export const produkLbl = PRODUK_LBL.toLowerCase();
