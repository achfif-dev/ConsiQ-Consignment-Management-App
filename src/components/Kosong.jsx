import React from "react";
import { bukaTab } from "../lib/bukaTab";
import { Btn } from "./ui/Primitives";

// Isi tabel/daftar yang kosong: apa sebabnya, dan (bila bisa) tombol ke langkah yang harus dikerjakan dulu.
export function Kosong({ pesan, tombol, tab }) {
  return (
    <div>
      <div style={{ marginBottom: tab ? 12 : 0, lineHeight: 1.6 }}>{pesan}</div>
      {tab && <Btn size="sm" onClick={() => bukaTab(tab)}>{tombol}</Btn>}
    </div>
  );
}
