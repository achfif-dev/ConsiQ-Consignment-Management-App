import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { alamatKlien, ambilKlien } from "../src/lib/klien.js";

const ihya = JSON.parse(readFileSync(new URL("../public/klien/ihya.json", import.meta.url)));
const jawab = (status, data) => async () => ({ ok: status === 200, status, json: async () => data });

test("alamat: bawaan lokal, online harus https", () => {
  assert.equal(alamatKlien("ihya", ""), "/klien/ihya.json");
  assert.equal(alamatKlien("ihya", " https://x.test/klien/ "), "https://x.test/klien/ihya.json");
  assert.throws(() => alamatKlien("ihya", "http://x.test"));
});

test("klien dimuat dari alamat online", async () => {
  let diminta;
  const hasil = await ambilKlien(" IHYA ", { basis: "https://x.test",
    fetchFn: async (u) => { diminta = u; return jawab(200, ihya)(); } });
  assert.equal(diminta, "https://x.test/ihya.json");
  assert.equal(hasil.firebase.projectId, ihya.firebase.projectId);
});

test("pesan galat dibedakan", async () => {
  await assert.rejects(ambilKlien("xx", { fetchFn: jawab(404) }), /tidak ditemukan/);
  await assert.rejects(ambilKlien("xx", { fetchFn: jawab(500) }), /Coba lagi/);
  await assert.rejects(ambilKlien("xx", { fetchFn: async () => { throw new Error(); } }), /internet/);
  await assert.rejects(ambilKlien("../x", { fetchFn: jawab(200, ihya) }), /Kode hanya/);
});
