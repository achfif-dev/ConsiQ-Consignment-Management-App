import { MULTI, KLIEN, NS } from "../lib/klien";
// ─────────────────────────────────────────────
//  APP CONFIG — konfigurasi runtime untuk White Label
// ─────────────────────────────────────────────
// Menyimpan branding (nama, logo, warna) dan konfigurasi Firebase di
// localStorage, supaya BISA DIUBAH LEWAT UI (Setup Wizard) tanpa perlu
// mengedit source code / build ulang. Ini yang memungkinkan aplikasi yang
// SAMA PERSIS dipakai oleh perusahaan konsinyasi lain, cukup dengan mengisi
// wizard: nama, logo, warna, dan Firebase project mereka sendiri.
//
// Prioritas nilai: localStorage (diisi lewat wizard) → DEFAULT bawaan
// (identitas Generasi Wangi Group, supaya instance yang sudah berjalan
// sekarang tidak berubah/rusak kalau belum pernah mengisi wizard).

import { DEFAULT_FONT_VALUE } from "../theme/fonts";

const STORAGE_KEY = "gw_app_config" + NS;

// Di luar Vite (tes Node) import.meta.env tidak ada.
const ENV = import.meta.env || {};

// ✅ FIX: kredensial Firebase GWG SEBELUMNYA tertanam permanen sebagai
// fallback di kode JS (bukan cuma placeholder) — akibatnya wizard TIDAK
// PERNAH otomatis muncul untuk fork/instance manapun, termasuk instance
// perusahaan lain yang belum sempat mengisi Firebase sendiri (mereka diam-
// diam akan terhubung ke database GWG tanpa disadari). Sekarang kredensial
// bawaan dipindah ke variabel .env (VITE_FIREBASE_*, dibaca saat BUILD) —
// instance GWG yang sudah berjalan tetap jalan normal (nilainya sudah ada
// di .env), tapi fork baru yang BELUM mengisi .env-nya akan benar-benar
// kosong, sehingga isFirebaseConfigured() = false dan Setup Wizard otomatis
// tampil di login, seperti mestinya.
const _envFirebase = {
  apiKey: ENV.VITE_FIREBASE_API_KEY || "",
  authDomain: ENV.VITE_FIREBASE_AUTH_DOMAIN || "",
  databaseURL: ENV.VITE_FIREBASE_DATABASE_URL || "",
  projectId: ENV.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: ENV.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: ENV.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: ENV.VITE_FIREBASE_APP_ID || "",
};

// ✅ FIX WHITE LABEL: brand default SEBELUMNYA hardcode string "Generasi
// Wangi Group" dkk langsung di JS — artinya device/browser mana pun yang
// BELUM PERNAH mengisi Setup Wizard (localStorage kosong) akan menampilkan
// identitas GWG, bukan identitas pelanggan white-label, walau .env Firebase
// project mereka sudah benar. Sekarang default-nya ikut pola yang sama
// dengan _envFirebase di atas: dibaca dari VITE_APP_* saat build. Fork baru
// yang mengisi Secrets-nya akan langsung tampil dengan identitas sendiri
// SEBELUM wizard sempat diisi sama sekali; instance GWG yang sudah berjalan
// tidak berubah karena nilai lama tetap dipakai sebagai fallback string di
// sisi kanan (||) kalau env belum diisi.
// Mode multi-klien: identitas dari secret build TIDAK boleh dipakai, karena akan tampil di
// semua perusahaan dan tersimpan ke database perusahaan baru saat Super Admin pertama login.
export function brandBawaan(env, klien, multi) {
  const e = multi ? {} : env;
  const nama = (multi && klien?.nama) || "";
  return {
    companyName: nama || e.VITE_APP_COMPANY_NAME || "ConsiQ",
    appName: e.VITE_APP_SHORT_NAME || "ConsiQ",
    tagline: e.VITE_APP_TAGLINE || "Smart Consignment Platform",
    footerText: nama || e.VITE_APP_FOOTER || "ConsiQ · Smart Consignment Platform",
    primaryColor: e.VITE_APP_PRIMARY_COLOR || "#0A2A5E",
    accentColor: e.VITE_APP_ACCENT_COLOR || "#1ED2E6",
  };
}
const _envBrand = brandBawaan(ENV, KLIEN, MULTI);

const DEFAULT_CONFIG = {
  brand: {
    companyName: _envBrand.companyName,
    appName: _envBrand.appName,
    // ✅ MULTI BIDANG USAHA: aplikasi ini sejak awal sudah memakai istilah
    // generik (Produk/Toko/Kontrol/Rekap/Bagi Hasil, dst — bukan istilah
    // khusus parfum), jadi SECARA FUNGSIONAL sudah bisa dipakai perusahaan
    // konsinyasi bidang apa pun. `businessField` di sini sifatnya deskriptif
    // saja (dipakai untuk saran tagline & ditampilkan di Ringkasan wizard),
    // TIDAK mengubah/menyembunyikan fitur apa pun berdasarkan nilainya.
    businessField: "", // kosong = generik ("Sistem Manajemen Konsinyasi" tanpa embel-embel bidang)
    businessFieldOther: "", // dipakai kalau businessField === "lainnya"
    tagline: _envBrand.tagline,
    footerText: _envBrand.footerText,
    logoDataUrl: "", // kosong = pakai logo bawaan (file public/logo.png / resources/icon.png)
    primaryColor: _envBrand.primaryColor, // dipetakan ke T.green
    accentColor: _envBrand.accentColor,  // dipetakan ke T.gold
    fontFamily: DEFAULT_FONT_VALUE, // ✅ FONT DINAMIS: lihat src/theme/fonts.js
    // Istilah kustom (lihat src/config/istilah.js). String kosong = bawaan.
    // Semua kunci selalu ada supaya "dikosongkan lagi" ikut tersinkron.
    istilah: { wilayah: "", rute: "", toko: "", produk: "", sales: "", kontrol: "", rekap: "", bagiHasil: "", satuan: "" },
  },
  // Kosong kalau .env belum diisi VITE_FIREBASE_* — lihat komentar di atas.
  firebase: _envFirebase,
  // Email akun Google yang otomatis mendapat akses Admin penuh kapan pun
  // login, apa pun yang tercatat di tabel Pengguna (lihat isSuperAdminEmail
  // di src/config/superAdmin.js). Kosong = tidak ada Super Admin khusus
  // (mengandalkan mekanisme "akun pertama yang login otomatis jadi Admin").
  superAdminEmail: ENV.VITE_SUPER_ADMIN_EMAIL || "",
  // Sudah pernah menyelesaikan Setup Wizard setidaknya sekali di perangkat
  // ini — dipakai supaya wizard tidak otomatis muncul lagi tiap refresh
  // kalau memang sengaja tidak mau mengisi Firebase (mis. mode demo).
  setupCompleted: false,
};

function deepMerge(base, override) {
  const out = { ...base };
  Object.keys(override || {}).forEach(k => {
    if (override[k] && typeof override[k] === "object" && !Array.isArray(override[k])) {
      out[k] = deepMerge(base[k] || {}, override[k]);
    } else if (override[k] !== undefined) {
      out[k] = override[k];
    }
  });
  return out;
}

// Nilai dari environment (Vercel/Netlify) SELALU menang atas cache localStorage.
// Tanpa ini, perangkat yang pernah menyimpan konfigurasi akan terus memakai
// email Super Admin / project Firebase lama walau environment sudah diperbaiki.
const bersih = (v) => String(v || "").trim().replace(/^["']|["']$/g, "").trim();
function normalkan(cfg) {
  return {
    ...cfg,
    firebase: MULTI ? (KLIEN?.firebase || { apiKey: "" }) : _envFirebase.apiKey ? _envFirebase : cfg.firebase,
    superAdminEmail: bersih(MULTI ? KLIEN?.superAdminEmail : ENV.VITE_SUPER_ADMIN_EMAIL || cfg.superAdminEmail).toLowerCase(),
  };
}

export function loadAppConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return normalkan(DEFAULT_CONFIG);
    return normalkan(deepMerge(DEFAULT_CONFIG, JSON.parse(raw)));
  } catch {
    return normalkan(DEFAULT_CONFIG);
  }
}

export function saveAppConfig(partial) {
  const current = loadAppConfig();
  const next = deepMerge(current, partial);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch (e) {
    console.warn("Gagal menyimpan konfigurasi aplikasi:", e);
  }
  return next;
}

export function resetAppConfig() {
  try { localStorage.removeItem(STORAGE_KEY); } catch {}
}

export function isFirebaseConfigured(cfg = loadAppConfig()) {
  return !!cfg.firebase.apiKey;
}

export function getBrandLogo(cfg = loadAppConfig()) {
  // ✅ OPTIMASI: fallback default sekarang mengarah ke file /logo.png biasa
  // (di public/), bukan lagi string base64 ~127KB yang di-embed langsung
  // di kode JS. Sama sekali tidak mengubah cara white-label bekerja —
  // logo custom perusahaan lain (logoDataUrl) tetap disimpan sebagai data
  // URL terpisah di localStorage lewat Setup Wizard, tidak menyentuh file
  // ini. Ini cuma soal BAGAIMANA logo default GWG dikirim ke browser:
  // sebagai file gambar biasa yang bisa di-cache terpisah oleh service
  // worker, bukan ikut membengkakkan bundle JS.
  return cfg.brand.logoDataUrl || "/logo.png";
}

// ── Istilah yang bisa diganti. `baku` = kata asli di aplikasi.
export const ISTILAH_KEYS = [
  { key: "wilayah",   baku: "Wilayah",    contoh: "Area, Cabang, Daerah" },
  { key: "rute",      baku: "Rute",       contoh: "Jalur, Trip, Zona" },
  { key: "toko",      baku: "Toko",       contoh: "Outlet, Mitra, Konter" },
  { key: "produk",    baku: "Produk",     contoh: "Menu, Barang, Komoditas" },
  { key: "sales",     baku: "Sales",      contoh: "Kurir, Kanvaser, Petugas" },
  { key: "kontrol",   baku: "Kontrol",    contoh: "Kunjungan, Opname, Cek" },
  { key: "rekap",     baku: "Rekap",      contoh: "Laporan, Ringkasan" },
  { key: "bagiHasil", baku: "Bagi Hasil", contoh: "Dividen, Profit Share" },
  { key: "satuan",    baku: "pcs",        contoh: "botol, pack, kg" },
];
export const ISTILAH_MAKS = 20;
// Hanya huruf, angka, spasi, titik, dan strip: istilah ikut dipakai di nama
// sheet & header Excel. Spasi ujung dibiarkan supaya masih bisa diketik.
export const bersihkanIstilah = (v) =>
  String(v || "").replace(/[^\p{L}\p{N} .\-]/gu, "").replace(/\s+/g, " ").slice(0, ISTILAH_MAKS);

// ── Bidang Bisnis (industri) — dipakai di Setup Wizard supaya perusahaan
// konsinyasi bidang APA PUN (bukan cuma parfum/wewangian seperti GWG) bisa
// isi identitas usahanya sendiri. Daftar ini hanya contoh umum; "Lainnya"
// selalu tersedia untuk bidang yang tidak ada di daftar.
// Setiap bidang punya "profil" tampilan: kunci ikon (dipetakan ke komponen
// lucide di theme/icons.jsx), istilah untuk "Produk", dan contoh isian.
// Profil HANYA mengubah tampilan (ikon, label, placeholder) — struktur data
// & fitur konsinyasi tetap sama untuk semua bidang.
export const GENERIC_PROFILE = {
  icon: "package",
  produk: "Produk",
  contoh: { kode: "A, B, C", nama: "Produk A", tipe: "Kategori / jenis produk — isi bebas" },
  perusahaan: "Nama Usaha Anda", aplikasi: "Nama Aplikasi Anda", footer: "Nama Usaha Anda · Kota Anda",
};

export const BUSINESS_FIELD_OPTIONS = [
  { value: "parfum",     label: "Parfum & Wewangian", profile: { icon: "sprayCan", produk: "Produk",
      contoh: { kode: "R, B, P, LP", nama: "Roll On", tipe: "Roll, Botol, Legend, Spray" },
      perusahaan: "Aroma Nusantara Group", aplikasi: "ANG Super App", footer: "Aroma Nusantara Group · Kota Anda" } },
  { value: "fashion",    label: "Fashion & Pakaian", profile: { saran: { toko: "Butik" }, icon: "shirt", produk: "Produk",
      contoh: { kode: "K, C, J", nama: "Kaos Polos", tipe: "Kaos, Celana, Jaket" },
      perusahaan: "Busana Nusantara", aplikasi: "Busana Super App", footer: "Busana Nusantara · Kota Anda" } },
  { value: "fnb",        label: "Makanan & Minuman (F&B)", profile: { saran: { toko: "Outlet" }, icon: "utensils", produk: "Menu",
      contoh: { kode: "BR, KR", nama: "Brownies Cokelat", tipe: "Kue, Minuman, Camilan" },
      perusahaan: "Dapur Nusantara", aplikasi: "Dapur Super App", footer: "Dapur Nusantara · Kota Anda" } },
  { value: "kosmetik",   label: "Kosmetik & Perawatan Tubuh", profile: { saran: { toko: "Gerai" }, icon: "sparkles", produk: "Produk",
      contoh: { kode: "LP, SK", nama: "Lip Balm", tipe: "Skincare, Make Up, Body Care" },
      perusahaan: "Cantika Nusantara", aplikasi: "Cantika Super App", footer: "Cantika Nusantara · Kota Anda" } },
  { value: "elektronik", label: "Elektronik & Gadget", profile: { saran: { toko: "Konter" }, icon: "smartphone", produk: "Produk",
      contoh: { kode: "CH, KB", nama: "Charger Type-C", tipe: "Aksesoris, Gadget, Kabel" },
      perusahaan: "Teknologi Nusantara", aplikasi: "Tekno Super App", footer: "Teknologi Nusantara · Kota Anda" } },
  { value: "atk",        label: "Buku & Alat Tulis", profile: { icon: "book", produk: "Produk",
      contoh: { kode: "BK, PN", nama: "Buku Tulis A5", tipe: "Buku, Alat Tulis, Kertas" },
      perusahaan: "Pustaka Nusantara", aplikasi: "Pustaka Super App", footer: "Pustaka Nusantara · Kota Anda" } },
  { value: "rumahtangga",label: "Peralatan Rumah Tangga", profile: { icon: "armchair", produk: "Produk",
      contoh: { kode: "GL, PN", nama: "Gelas Kaca", tipe: "Dapur, Kebersihan, Dekorasi" },
      perusahaan: "Griya Nusantara", aplikasi: "Griya Super App", footer: "Griya Nusantara · Kota Anda" } },
  { value: "pertanian",  label: "Hasil Pertanian & Sembako", profile: { saran: { toko: "Mitra", wilayah: "Daerah" }, icon: "sprout", produk: "Komoditas",
      contoh: { kode: "BR, GL", nama: "Beras Premium", tipe: "Beras, Sayur, Bumbu" },
      perusahaan: "Tani Nusantara", aplikasi: "Tani Super App", footer: "Tani Nusantara · Kota Anda" } },
  { value: "mainan",     label: "Mainan & Hobi", profile: { icon: "puzzle", produk: "Produk",
      contoh: { kode: "PZ, RC", nama: "Puzzle 100 Keping", tipe: "Edukatif, Koleksi, Outdoor" },
      perusahaan: "Mainan Nusantara", aplikasi: "Mainan Super App", footer: "Mainan Nusantara · Kota Anda" } },
  { value: "lainnya",    label: "Lainnya", profile: GENERIC_PROFILE },
];

// Perbandingan isi tanpa peduli urutan kunci: Realtime Database mengembalikan
// kunci terurut abjad, sehingga JSON.stringify biasa selalu terlihat "beda".
export function samaIsi(a, b) {
  const urut = (v) => v && typeof v === "object"
    ? Object.fromEntries(Object.keys(v).sort().map(k => [k, urut(v[k])]))
    : v;
  return JSON.stringify(urut(a)) === JSON.stringify(urut(b));
}

// Profil tampilan sesuai bidang bisnis; kosong/tidak dikenal = generik.
export function getBusinessProfile(brand) {
  const found = BUSINESS_FIELD_OPTIONS.find(o => o.value === brand?.businessField);
  return { ...GENERIC_PROFILE, ...(found?.profile || {}) };
}

export function getBusinessFieldLabel(brand) {
  if (!brand) return "";
  if (brand.businessField === "lainnya") return (brand.businessFieldOther || "").trim();
  const found = BUSINESS_FIELD_OPTIONS.find(o => o.value === brand.businessField);
  return found ? found.label : "";
}

// Saran tagline otomatis berdasarkan bidang bisnis yang dipilih — HANYA
// dipakai sebagai placeholder/contoh di wizard (bukan dipaksa mengisi),
// supaya field "Sistem Manajemen Konsinyasi" tetap generik apa pun bidang
// usahanya, tapi user tetap dapat contoh yang relevan dengan bidangnya.
export function suggestTagline(brand) {
  const field = getBusinessFieldLabel(brand);
  return field
    ? `Super App · Sistem Manajemen Konsinyasi ${field}`
    : "Super App · Sistem Manajemen Konsinyasi";
}

// ── Util warna: bikin varian terang ("Lt") & sedikit lebih terang
// ("Mid") dari SATU warna utama yang dipilih user di wizard, supaya tidak
// perlu color-picker terpisah untuk tiap varian.
function hexToRgb(hex) {
  const clean = (hex || "#000000").replace("#", "");
  const full = clean.length === 3 ? clean.split("").map(c => c + c).join("") : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}
function rgbToHex([r, g, b]) {
  return "#" + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
}
export function mixColor(hex, targetHex, amount) {
  const [r, g, b] = hexToRgb(hex);
  const [tr, tg, tb] = hexToRgb(targetHex);
  return rgbToHex([r + (tr - r) * amount, g + (tg - g) * amount, b + (tb - b) * amount]);
}
export function lighten(hex, amount = 0.85) { return mixColor(hex, "#FFFFFF", amount); }
export function darken(hex, amount = 0.25) { return mixColor(hex, "#000000", amount); }
