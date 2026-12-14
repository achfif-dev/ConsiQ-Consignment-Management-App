// Membuat Firebase Rules dari template. Dipakai aplikasi (tombol "Salin Rules")
// DAN scripts/setup.mjs, supaya hasilnya selalu sama. Tanpa dependensi.
export const PLACEHOLDER = "__SUPER_ADMIN_EMAIL__";

// Tanda kutip & backslash ditolak: email disisipkan ke dalam ekspresi Rules.
export const emailValid = (v) =>
  /^[^\s@'"\\]+@[^\s@'"\\]+\.[^\s@'"\\]+$/.test(String(v || "").trim());

export function buildRules(template, email) {
  if (!emailValid(email)) throw new Error("Email Super Admin tidak valid.");
  const rules = template.split(PLACEHOLDER).join(email.trim().toLowerCase());
  JSON.parse(rules); // pastikan masih JSON valid
  return rules;
}
