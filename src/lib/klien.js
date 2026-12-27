// Mode satu aplikasi untuk banyak klien (aktif bila VITE_MULTI_KLIEN=true).
// Tiap klien = satu file public/klien/<kode>.json. Data lokal dipisah per klien lewat akhiran NS.
const ENV = import.meta.env || {};
const KUNCI = "consiq_klien";
export const MULTI = ENV.VITE_MULTI_KLIEN === "true";

function baca() {
  if (!MULTI) return null;
  try { return JSON.parse(localStorage.getItem(KUNCI) || "null"); } catch { return null; }
}
export const KLIEN = baca();
export const NS = KLIEN ? `__${KLIEN.id}` : "";

// Alamat daftar klien. APK WAJIB mengisi VITE_KLIEN_URL (https) supaya klien baru tidak perlu
// build ulang; tanpa itu "/klien" berarti file yang ikut terbungkus di dalam aplikasi.
export function alamatKlien(id, basis = ENV.VITE_KLIEN_URL) {
  const dasar = String(basis || "").trim().replace(/\/+$/, "") || "/klien";
  if (dasar !== "/klien" && !/^https:\/\//i.test(dasar)) throw new Error("VITE_KLIEN_URL harus diawali https://");
  return `${dasar}/${id}.json`;
}

export async function ambilKlien(kode, { basis, fetchFn = fetch } = {}) {
  const id = String(kode || "").trim().toLowerCase();
  if (!/^[a-z0-9-]{2,32}$/.test(id)) throw new Error("Kode hanya huruf, angka, dan tanda hubung.");
  const url = alamatKlien(id, basis);
  let res;
  try { res = await fetchFn(url, { cache: "no-store", signal: AbortSignal.timeout(15000) }); }
  catch { throw new Error("Butuh internet untuk memilih perusahaan pertama kali."); }
  if (!res.ok && res.status !== 404) throw new Error("Daftar perusahaan sedang tidak bisa dibuka. Coba lagi.");
  const data = res.ok ? await res.json().catch(() => null) : null;
  const f = data?.firebase;
  if (!f?.apiKey || !f.authDomain || !f.databaseURL || !f.projectId || !data.superAdminEmail)
    throw new Error("Kode perusahaan tidak ditemukan atau konfigurasinya belum lengkap.");
  return { id, nama: data.nama || id, firebase: f, superAdminEmail: data.superAdminEmail };
}

export async function pilihKlien(kode) {
  localStorage.setItem(KUNCI, JSON.stringify(await ambilKlien(kode)));
  window.location.reload();
}
export function gantiKlien() {
  localStorage.removeItem(KUNCI);
  window.location.reload();
}
