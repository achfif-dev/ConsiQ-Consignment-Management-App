// Admin klien tidak boleh mengubah baris/blokir Super Admin atau merusak backup yang masih baru.
import test from "node:test";
import assert from "node:assert/strict";
import { muatRules, EMAIL_SUPER_ADMIN_TES as SA } from "./helpers/muat-rules.mjs";

const r = muatRules("-").rules.consiq_data;
const teks = JSON.stringify(r);

test("placeholder terisi semua", () => assert.ok(!teks.includes("__SUPER_ADMIN")));
test("baris & blokir Super Admin terkunci", () => {
  assert.ok(r.shared.pengguna.$penggunaId[".write"].includes("$penggunaId !== 'U_superadmin-tes_at_example_dot_com'"));
  assert.ok(r.shared.deletedUsers.$emailKey[".write"].includes("$emailKey !== 'superadmin-tes_at_example_dot_com'"));
});
test("_backups tidak punya .write di induk (tidak bisa dihapus sekaligus)", () => {
  assert.equal(r._backups[".write"], undefined);
  assert.ok(r._backups.$key[".write"].includes(SA));
  assert.ok(r._backups.$key[".write"].includes("259200000"));
});
