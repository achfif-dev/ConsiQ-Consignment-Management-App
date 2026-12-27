import React, { useState } from "react";
import { pilihKlien } from "../lib/klien";
import { T } from "../theme/tokens";

export function PilihKlien() {
  const [kode, setKode] = useState("");
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const lanjut = async () => {
    setSibuk(true); setGalat("");
    try { await pilihKlien(kode); } catch (e) { setGalat(e.message); setSibuk(false); }
  };
  const kotak = { width: "100%", boxSizing: "border-box", padding: 13, borderRadius: 12, fontSize: 16, fontFamily: "inherit" };
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: T.green, fontFamily: T.fontFamily }}>
      <div style={{ background: T.white, borderRadius: 20, padding: 32, maxWidth: 380, width: "100%", textAlign: "center" }}>
        <h1 style={{ fontSize: 22, color: T.green, margin: "0 0 16px" }}>ConsiQ</h1>
        <input value={kode} onChange={e => setKode(e.target.value)} onKeyDown={e => e.key === "Enter" && lanjut()}
          placeholder="Kode perusahaan" autoCapitalize="none" autoCorrect="off" style={{ ...kotak, border: `1px solid ${T.gray200}` }} />
        <button onClick={lanjut} disabled={sibuk || !kode.trim()} style={{ ...kotak, marginTop: 12, border: 0, background: T.green, color: T.white, fontWeight: 700 }}>
          {sibuk ? "Memeriksa..." : "Lanjut"}
        </button>
        {galat && <p role="alert" style={{ color: T.red, fontSize: 13 }}>{galat}</p>}
      </div>
    </div>
  );
}
