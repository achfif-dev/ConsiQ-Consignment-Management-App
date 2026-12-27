import test from "node:test";
import assert from "node:assert/strict";
import { alamatRules, bacaKlien, prosesKlien, samaRules } from "../scripts/pasang-rules.mjs";

const cfg = { superAdminEmail: "a@b.com", firebase: { projectId: "consiq-x",
  databaseURL: "https://consiq-x-default-rtdb.asia-southeast1.firebasedatabase.app" } };
const template = '{"rules":{".read":"auth.token.email === \'__SUPER_ADMIN_EMAIL__\'"}}';

function server(awal) {
  let isi = awal; const put = [];
  return { put, fetchFn: async (_u, o) => {
    if (o.method === "PUT") { isi = o.body; put.push(o.body); }
    return { ok: true, status: 200, text: async () => isi };
  } };
}
const jalankan = (s, mode, cadang = () => {}) =>
  prosesKlien({ id: "x", cfg, template, token: "t", mode, fetchFn: s.fetchFn, simpanCadangan: cadang });

test("mode cek tidak menulis", async () => {
  const s = server('{"rules":{}}');
  assert.match(await jalankan(s, "cek"), /BERBEDA/);
  assert.equal(s.put.length, 0);
});

test("mode pasang menulis sekali, lalu dianggap sama", async () => {
  const s = server('{"rules":{}}');
  assert.equal(await jalankan(s, "pasang"), "DIPASANG");
  assert.equal(await jalankan(s, "pasang"), "sudah sama");
  assert.equal(s.put.length, 1);
  assert.ok(s.put[0].includes("a@b.com"));
});

test("cadangan gagal = tidak memasang", async () => {
  const s = server('{"rules":{}}');
  await assert.rejects(jalankan(s, "pasang", () => { throw new Error("penuh"); }));
  assert.equal(s.put.length, 0);
});

test("databaseURL asing ditolak", () => {
  for (const databaseURL of ["https://jahat.com", "http://consiq-x.firebaseio.com", "https://lain-default-rtdb.firebaseio.com"])
    assert.throws(() => alamatRules({ firebase: { projectId: "consiq-x", databaseURL } }));
});

test("urutan kunci diabaikan; contoh.json dilewati", () => {
  assert.ok(samaRules('{"a":1,"b":2}', '{"b":2,"a":1}'));
  assert.ok(!bacaKlien().includes("contoh"));
  assert.throws(() => bacaKlien("public/klien", "tidakada"));
});
