// Memuat Firebase Rules untuk tes.
// Urutan: (1) file snapshot bernomor di firebase-rules/ bila ada,
// (2) kalau tidak ada -> template TERBARU (firebase-rules/database.rules.template.json)
//     dengan email Super Admin palsu. Template adalah sumber kebenaran Rules
//     yang dipublikasikan, sedangkan file database.rules.json hasil "npm run setup"
//     sengaja ada di .gitignore sehingga tidak ada di CI / clone baru.
import { readFileSync, existsSync } from "node:fs";
import { buildRules } from "../../src/lib/rulesBuilder.js";

const DIR = new URL("../../firebase-rules/", import.meta.url);
export const EMAIL_SUPER_ADMIN_TES = "superadmin-tes@example.com";

export function templateRulesTeks() {
  const tpl = readFileSync(new URL("database.rules.template.json", DIR), "utf8");
  return buildRules(tpl, EMAIL_SUPER_ADMIN_TES);
}

export function muatRules(namaFileSnapshot) {
  const f = new URL(namaFileSnapshot, DIR);
  const teks = existsSync(f) ? readFileSync(f, "utf8") : templateRulesTeks();
  return JSON.parse(teks);
}
