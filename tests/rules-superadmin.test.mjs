// Super Admin tidak boleh bisa terkunci oleh isi tabel Pengguna.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildRules } from "../src/lib/rulesBuilder.js";

String.prototype.matches = function (r) { return r.test(String(this)); };
String.prototype.beginsWith = function (s) { return String(this).startsWith(s); };
const realReplace = String.prototype.replace;

const tpl = readFileSync(new URL("../firebase-rules/database.rules.template.json", import.meta.url), "utf8");
const rules = JSON.parse(buildRules(tpl, "Bos@Contoh.com")).rules.consiq_data;

function snap(tree, path = []) {
  const get = () => path.reduce((n, k) => (n == null ? undefined : n[k]), tree);
  return {
    child: (p) => snap(tree, [...path, ...String(p).split("/")]),
    val: () => get() ?? null,
    exists: () => get() != null,
    hasChildren: () => !!get() && typeof get() === "object" && Object.keys(get()).length > 0,
  };
}
// Rules RTDB: replace() mengganti SEMUA kemunculan.
function run(expr, email, tree, extra = {}) {
  String.prototype.replace = function (a, b) { return typeof a === "string" ? this.split(a).join(b) : realReplace.call(this, a, b); };
  try {
    const vars = { auth: { token: { email, email_verified: true } }, root: snap(tree), ...extra };
    return new Function(...Object.keys(vars), `return (${expr});`)(...Object.values(vars));
  } finally { String.prototype.replace = realReplace; }
}

const ID = "U_bos_at_contoh_dot_com";
const keadaan = {
  "database kosong": {},
  "baris sendiri Viewer": { consiq_data: { shared: { pengguna: { [ID]: { role: "Viewer" } } } } },
  "orang lain sudah daftar": { consiq_data: { shared: { pengguna: { U_x: { role: "Viewer" } } } } },
};
for (const [nama, tree] of Object.entries(keadaan)) {
  test(`Super Admin tetap bisa baca & tulis: ${nama}`, () => {
    for (const t of ["pengguna", "wilayah", "rute", "toko", "produk"]) assert.equal(run(rules.shared[t][".read"], "bos@contoh.com", tree), true, t);
    for (const t of ["wilayah", "rute", "toko", "produk"]) assert.equal(run(rules.shared[t][".write"], "bos@contoh.com", tree), true, t);
    assert.equal(run(rules.shared.pengguna.$penggunaId[".write"], "bos@contoh.com", tree, {
      $penggunaId: ID, data: snap(tree, ["consiq_data", "shared", "pengguna", ID]), newData: snap({ role: "Admin", email: "bos@contoh.com" }),
    }), true);
  });
  test(`Orang lain tetap ditolak: ${nama}`, () => {
    assert.equal(run(rules.shared.wilayah[".write"], "asing@x.com", tree), false);
  });
}
test("email berisi tanda kutip ditolak", () => {
  assert.throws(() => buildRules(tpl, "a'||true||'@x.com"));
});
