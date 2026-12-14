#!/usr/bin/env node
// ConsiQ — Setup cepat. Jalankan:  npm run setup
// Menanyakan beberapa hal, lalu membuat:
//   .env                                    (konfigurasi aplikasi)
//   firebase-rules/database.rules.json      (Rules Firebase dengan email Super Admin Anda)
//   .firebaserc                             (agar "npm run rules" tahu project Firebase Anda)
// Tanpa dependensi tambahan. Tidak ada data yang dikirim ke mana pun.
import fs from "node:fs";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const rl = readline.createInterface({ input, output, terminal: false });
// Antrean baris: aman untuk tempel (paste) banyak baris sekaligus.
const lines = rl[Symbol.asyncIterator]();
const nextLine = async () => {
  const { value, done } = await lines.next();
  return done ? "" : String(value);
};
const ask = async (q, def = "") => {
  output.write(def ? `${q} [${def}]: ` : `${q}: `);
  const a = (await nextLine()).trim();
  return a || def;
};
const askRequired = async (q, check, errMsg) => {
  for (;;) {
    const a = await ask(q);
    if (a && (!check || check(a))) return a;
    console.log("  ✗ " + (errMsg || "Wajib diisi."));
  }
};
const say = (s = "") => console.log(s);

say("\n=== ConsiQ — Setup Cepat ===");
say("Siapkan dulu 'firebaseConfig' dari Firebase Console (lihat PANDUAN-SETUP.md, Langkah 2).\n");

say("1) IDENTITAS APLIKASI");
const appName = await ask("Nama aplikasi", "ConsiQ");
const company = await ask("Nama perusahaan klien", appName);
const tagline = await ask("Tagline", "Smart Consignment Platform");
const color = await ask("Warna utama (hex)", "#0A2A5E");
const accent = await ask("Warna aksen (hex)", "#1ED2E6");

say("\n2) SUPER ADMIN");
say("Email akun Google pemilik. Akun ini otomatis jadi Admin saat login pertama.");
const admin = (await askRequired("Email Super Admin", (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Format email tidak valid.")).toLowerCase();

say("\n3) FIREBASE");
say("Tempel isi firebaseConfig (boleh seluruh blok { ... }), lalu ketik END di baris baru:");
let pasted = "";
for (;;) {
  const line = await nextLine();
  if (line.trim().toUpperCase() === "END") break;
  pasted += line + "\n";
}
const grab = (k) => (pasted.match(new RegExp(k + "\\s*[:=]\\s*[\"'`]([^\"'`]+)[\"'`]")) || [])[1] || "";
const fb = {};
for (const k of ["apiKey", "authDomain", "databaseURL", "projectId", "storageBucket", "messagingSenderId", "appId"]) fb[k] = grab(k);
if (!fb.databaseURL && fb.projectId) {
  say("  databaseURL tidak ada di teks yang ditempel (biasanya muncul setelah Realtime Database dibuat).");
  fb.databaseURL = await askRequired("databaseURL (https://....firebasedatabase.app)", (v) => /^https:\/\//.test(v), "Harus diawali https://");
}
const missing = Object.entries(fb).filter(([, v]) => !v).map(([k]) => k);
if (missing.length) { say("\n✗ Data Firebase belum lengkap: " + missing.join(", ") + ". Ulangi 'npm run setup'."); rl.close(); process.exit(1); }

say("\n4) OPSIONAL (Enter untuk lewati)");
const pkg = await ask("Package Android (hanya bila akan membuat APK; JANGAN diganti setelah APK dirilis)", "com.consiq.app");
const cloud = await ask("Cloudinary cloud name (fitur foto kunjungan)", "");
const preset = cloud ? await ask("Cloudinary upload preset (unsigned)", "") : "";
rl.close();

const env = `# Dibuat oleh "npm run setup" — JANGAN di-commit (sudah ada di .gitignore).
VITE_APP_TITLE=${appName} — Consignment Management App
VITE_APP_SHORT_NAME=${appName}
VITE_APP_DESCRIPTION=Aplikasi manajemen konsinyasi ${company}
VITE_APP_ID=${pkg}
VITE_THEME_COLOR=${color}
VITE_APP_COMPANY_NAME=${company}
VITE_APP_TAGLINE=${tagline}
VITE_APP_FOOTER=${company} · ${tagline}
VITE_APP_PRIMARY_COLOR=${color}
VITE_APP_ACCENT_COLOR=${accent}
VITE_FIREBASE_API_KEY=${fb.apiKey}
VITE_FIREBASE_AUTH_DOMAIN=${fb.authDomain}
VITE_FIREBASE_DATABASE_URL=${fb.databaseURL}
VITE_FIREBASE_PROJECT_ID=${fb.projectId}
VITE_FIREBASE_STORAGE_BUCKET=${fb.storageBucket}
VITE_FIREBASE_MESSAGING_SENDER_ID=${fb.messagingSenderId}
VITE_FIREBASE_APP_ID=${fb.appId}
VITE_SUPER_ADMIN_EMAIL=${admin}
VITE_CLOUDINARY_CLOUD_NAME=${cloud}
VITE_CLOUDINARY_UPLOAD_PRESET=${preset}
`;
if (fs.existsSync(".env")) { fs.copyFileSync(".env", ".env.bak"); say("\n(.env lama disimpan sebagai .env.bak)"); }
fs.writeFileSync(".env", env);

const tpl = fs.readFileSync("firebase-rules/database.rules.template.json", "utf8");
const rules = tpl.split("__SUPER_ADMIN_EMAIL__").join(admin);
JSON.parse(rules); // pastikan masih JSON valid
fs.writeFileSync("firebase-rules/database.rules.json", rules);
fs.writeFileSync(".firebaserc", JSON.stringify({ projects: { default: fb.projectId } }, null, 2) + "\n");

say("\n✅ Selesai. File dibuat: .env, firebase-rules/database.rules.json, .firebaserc");
say("\nLANGKAH BERIKUTNYA (wajib):");
say("  A. Pasang Rules ke Firebase — pilih salah satu:");
say("     • Lewat Console: Realtime Database → Rules → hapus isinya → tempel isi");
say("       firebase-rules/database.rules.json → Publish.");
say("     • Lewat terminal: npx firebase-tools login  lalu  npm run rules");
say("  B. Uji lokal: npm install  lalu  npm run dev");
say("  C. Untuk Netlify, masukkan isi .env ke Site settings → Environment variables");
say("     (lihat PANDUAN-SETUP.md, Langkah 5). Jangan lupa Authorized domains (Langkah 6).\n");
