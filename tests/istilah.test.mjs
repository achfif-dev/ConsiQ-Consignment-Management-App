import test from "node:test";
import assert from "node:assert/strict";
import { buatPenerjemah, L } from "../src/config/istilah.js";
import { samaIsi } from "../src/config/appConfig.js";

test("tanpa istilah kustom, teks tidak berubah", () => {
  const t = buatPenerjemah({});
  assert.equal(t("Master Toko · 3 pcs"), "Master Toko · 3 pcs");
  assert.equal(L`Hapus toko "${"Toko Barokah"}"?`, 'Hapus toko "Toko Barokah"?');
});

test("ganti istilah mengikuti huruf besar/kecil, hanya kata utuh", () => {
  const t = buatPenerjemah({ istilah: { toko: "Outlet", bagiHasil: "Profit Share", satuan: "botol" } });
  assert.equal(t("Toko toko TOKO pertokoan"), "Outlet outlet OUTLET pertokoan");
  assert.equal(t("Laporan Bagi Hasil (pcs)"), "Laporan Profit Share (botol)");
});

test("penggantian tidak berantai", () => {
  const t = buatPenerjemah({ istilah: { wilayah: "Cabang", rute: "Wilayah" } });
  assert.equal(t("Rute di Wilayah"), "Wilayah di Cabang");
});

test("bidang F&B memakai Menu, bisa ditimpa istilah kustom", () => {
  assert.equal(buatPenerjemah({ businessField: "fnb" })("Foto Produk"), "Foto Menu");
  assert.equal(buatPenerjemah({ businessField: "fnb", istilah: { produk: "Sajian" } })("Foto Produk"), "Foto Sajian");
});

test("karakter yang merusak nama sheet dibuang", () => {
  assert.equal(buatPenerjemah({ istilah: { toko: "Ou/t[le]t*?" } })("Toko"), "Outlet");
});

test("urutan kunci tidak dianggap perubahan", () => {
  assert.ok(samaIsi({ a: 1, b: { c: 2, d: 3 } }, { b: { d: 3, c: 2 }, a: 1 }));
  assert.ok(!samaIsi({ a: 1 }, { a: 2 }));
});
