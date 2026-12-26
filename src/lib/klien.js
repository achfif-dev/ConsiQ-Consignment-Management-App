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

export async function pilihKlien(kode) {
  const id = String(kode || "").trim().toLowerCase();
  if (!/^[a-z0-9-]{2,32}$/.test(id)) throw new Error("Kode hanya huruf, angka, dan tanda hubung.");
  let res;
  try { res = await fetch(`/klien/${id}.json`, { cache: "no-store" }); }
  catch { throw new Error("Butuh internet untuk memilih perusahaan pertama kali."); }
  const data = res.ok ? await res.json().catch(() => null) : null;
  const f = data?.firebase;
  if (!f?.apiKey || !f.authDomain || !f.databaseURL || !f.projectId || !data.superAdminEmail)
    throw new Error("Kode perusahaan tidak ditemukan atau konfigurasinya belum lengkap.");
  localStorage.setItem(KUNCI, JSON.stringify({ id, nama: data.nama || id, firebase: f, superAdminEmail: data.superAdminEmail }));
  window.location.reload();
}
export function gantiKlien() {
  localStorage.removeItem(KUNCI);
  window.location.reload();
}
