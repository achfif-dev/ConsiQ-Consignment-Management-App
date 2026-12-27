import test from "node:test";
import assert from "node:assert/strict";
import { brandBawaan } from "../src/config/appConfig.js";

const env = { VITE_APP_COMPANY_NAME: "Nama Build", VITE_APP_FOOTER: "Kaki Build" };

test("multi-klien: identitas dari kode perusahaan, bukan dari secret build", () => {
  const b = brandBawaan(env, { nama: "Barokah" }, true);
  assert.equal(b.companyName, "Barokah");
  assert.equal(b.footerText, "Barokah");
});

test("satu klien: tetap memakai secret build", () => {
  const b = brandBawaan(env, null, false);
  assert.equal(b.companyName, "Nama Build");
  assert.equal(b.footerText, "Kaki Build");
});
