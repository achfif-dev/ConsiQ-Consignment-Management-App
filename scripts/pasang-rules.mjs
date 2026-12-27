#!/usr/bin/env node
// Pasang Firebase Rules (Realtime Database) ke semua klien di public/klien/*.json.
// Env: FIREBASE_SERVICE_ACCOUNT (isi file kunci JSON), MODE = cek | pasang, KLIEN = semua | id,id
import fs from "node:fs";
import crypto from "node:crypto";
import { pathToFileURL } from "node:url";
import { buildRules } from "../src/lib/rulesBuilder.js";

const HOST_SAH = /\.(firebaseio\.com|firebasedatabase\.app)$/;

export function bacaKlien(dir = "public/klien", pilihan = "semua") {
  const semua = fs.readdirSync(dir)
    .filter((f) => f.endsWith(".json") && f !== "contoh.json")
    .map((f) => f.slice(0, -5)).sort();
  const minta = String(pilihan || "semua").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (!minta.length || minta.includes("semua")) return semua;
  const asing = minta.filter((id) => !semua.includes(id));
  if (asing.length) throw new Error(`Klien tidak ada di ${dir}: ${asing.join(", ")}`);
  return minta;
}

// Token hanya boleh dikirim ke database milik project klien itu sendiri.
export function alamatRules(cfg) {
  const { databaseURL, projectId } = cfg?.firebase || {};
  const u = new URL(String(databaseURL || ""));
  const nama = u.hostname.split(".")[0];
  if (u.protocol !== "https:" || !HOST_SAH.test(u.hostname) || !projectId
      || !(nama === projectId || nama === `${projectId}-default-rtdb`))
    throw new Error(`databaseURL tidak cocok dengan projectId "${projectId}"`);
  return `${u.origin}/.settings/rules.json`;
}

const urut = (v) => Array.isArray(v) ? v.map(urut) : v && typeof v === "object"
  ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, urut(v[k])])) : v;
export function samaRules(a, b) {
  try { return JSON.stringify(urut(JSON.parse(a))) === JSON.stringify(urut(JSON.parse(b))); }
  catch { return false; } // Rules berkomentar (diedit di Console) dianggap berbeda
}

export async function prosesKlien({ id, cfg, template, token, mode, fetchFn = fetch, simpanCadangan }) {
  const url = alamatRules(cfg);
  const baru = buildRules(template, cfg.superAdminEmail);
  const minta = async (opsi = {}) => {
    const res = await fetchFn(url, { ...opsi, redirect: "error", signal: AbortSignal.timeout(60000),
      headers: { Authorization: `Bearer ${token}` } });
    const teks = await res.text();
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${teks.slice(0, 300)}`);
    return teks;
  };
  const lama = await minta();
  simpanCadangan(id, lama); // gagal mencadangkan = tidak memasang
  if (samaRules(lama, baru)) return "sudah sama";
  if (mode !== "pasang") return "BERBEDA (belum dipasang)";
  await minta({ method: "PUT", body: baru });
  if (!samaRules(await minta(), baru)) throw new Error("Terkirim, tetapi isi di server tidak cocok");
  return "DIPASANG";
}

async function ambilToken(akun) {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const t = Math.floor(Date.now() / 1000);
  const isi = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({
    iss: akun.client_email, aud: "https://oauth2.googleapis.com/token", iat: t, exp: t + 3600,
    scope: "https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email",
  })}`;
  const ttd = crypto.sign("RSA-SHA256", Buffer.from(isi), akun.private_key).toString("base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", { method: "POST",
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${isi}.${ttd}` }) });
  const data = await res.json();
  if (!data.access_token) throw new Error(`Gagal mengambil token: ${data.error_description || data.error}`);
  return data.access_token;
}

async function utama() {
  const mode = process.env.MODE === "pasang" ? "pasang" : "cek";
  let akun;
  try { akun = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || ""); }
  catch { throw new Error("Secret FIREBASE_SERVICE_ACCOUNT kosong atau bukan JSON."); }
  const daftar = bacaKlien("public/klien", process.env.KLIEN);
  if (!daftar.length) throw new Error("Tidak ada klien di public/klien.");
  const template = fs.readFileSync("firebase-rules/database.rules.template.json", "utf8");
  const token = await ambilToken(akun);
  fs.mkdirSync("cadangan-rules", { recursive: true });
  const simpanCadangan = (id, teks) => fs.writeFileSync(`cadangan-rules/${id}.json`, teks);

  const hasil = [];
  let gagal = 0;
  for (const id of daftar) {
    try {
      const cfg = JSON.parse(fs.readFileSync(`public/klien/${id}.json`, "utf8"));
      hasil.push([id, await prosesKlien({ id, cfg, template, token, mode, simpanCadangan })]);
    } catch (e) {
      gagal++;
      hasil.push([id, `GAGAL: ${e.message.replace(/\s+/g, " ")}`]);
    }
  }
  const tabel = [`### Rules (mode: ${mode})`, "", "| Klien | Hasil |", "|---|---|",
    ...hasil.map(([id, h]) => `| ${id} | ${h.replace(/\|/g, "/")} |`), "",
    `${daftar.length - gagal} berhasil, ${gagal} gagal.`].join("\n");
  console.log(tabel);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, tabel + "\n");
  if (gagal) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  utama().catch((e) => { console.error(`::error::${e.message}`); process.exit(1); });
}
