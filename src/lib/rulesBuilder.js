// Membuat Firebase Rules dari template. Dipakai aplikasi (tombol "Salin Rules")
// DAN scripts/setup.mjs, supaya hasilnya selalu sama. Tanpa dependensi.
export const PLACEHOLDER = "__SUPER_ADMIN_EMAIL__";

// Tanda kutip & backslash ditolak: email disisipkan ke dalam ekspresi Rules.
export const emailValid = (v) =>
  /^[^\s@'"\\]+@[^\s@'"\\]+\.[^\s@'"\\]+$/.test(String(v || "").trim());

export function buildRules(template, email) {
  if (!emailValid(email)) throw new Error("Email Super Admin tidak valid.");
  const bersih = email.trim().toLowerCase();
  // Kunci baris Super Admin di tabel pengguna; harus sama dengan encodeEmailKey (dataHelpers.js).
  const kunci = bersih.replace(/\./g, "_dot_").replace(/@/g, "_at_").replace(/[#$[\]/]/g, "_");
  const rules = template.split(PLACEHOLDER).join(bersih).split("__SUPER_ADMIN_KEY__").join(kunci);
  JSON.parse(rules); // pastikan masih JSON valid
  return rules;
}
