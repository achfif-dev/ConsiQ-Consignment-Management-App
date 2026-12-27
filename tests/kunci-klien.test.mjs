import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Kunci yang menyimpan data atau status milik perusahaan wajib memakai NS.
const KUNCI = [/consiq_backup(?!_\$\{(ts|new|b\.))/, /consiq_last_autobackup/, /consiq_last_full_export/, /consiq\.analitikToko\.v1/];

test("kunci penyimpanan per perusahaan memakai NS", () => {
  for (const f of ["src/hooks/useDB.js", "src/App.jsx", "src/lib/analitikConfig.js"]) {
    for (const baris of readFileSync(f, "utf8").split("\n")) {
      if (!/localStorage|CACHE_KEY =/.test(baris)) continue;
      if (KUNCI.some((k) => k.test(baris))) assert.ok(baris.includes("NS"), `${f}: ${baris.trim()}`);
    }
  }
});
