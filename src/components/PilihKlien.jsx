import React, { useEffect, useState } from "react";
import { pilihKlien } from "../lib/klien";
import { T } from "../theme/tokens";

// Sama dengan aturan di lib/klien.js: huruf kecil, angka, tanda hubung.
const bersihkan = (v) => String(v || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 32);

export function PilihKlien() {
  // Tautan ...?kode=ihya mengisi kolom otomatis (pengguna tetap menekan Lanjut).
  const [kode, setKode] = useState(() => bersihkan(new URLSearchParams(window.location.search).get("kode")));
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [online, setOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const cek = () => setOnline(navigator.onLine);
    window.addEventListener("online", cek);
    window.addEventListener("offline", cek);
    return () => { window.removeEventListener("online", cek); window.removeEventListener("offline", cek); };
  }, []);

  const lanjut = async (e) => {
    e.preventDefault();
    if (sibuk || kode.length < 2) return;
    setSibuk(true); setGalat("");
    try { await pilihKlien(kode); } catch (err) { setGalat(err.message); setSibuk(false); }
  };

  const mati = sibuk || kode.length < 2;
  return (
    <main className="pk" style={{ fontFamily: T.fontFamily, background: `linear-gradient(135deg, ${T.green} 0%, ${T.greenMid} 60%, #0A3526 100%)` }}>
      <style>{`
        .pk{min-height:100vh;min-height:100dvh;display:flex;align-items:center;justify-content:center;
          padding:calc(20px + env(safe-area-inset-top,0px)) 20px calc(20px + env(safe-area-inset-bottom,0px));box-sizing:border-box}
        .pk form{box-sizing:border-box;width:100%;max-width:400px;background:${T.white};border-radius:20px;padding:36px 28px 28px;box-shadow:0 20px 60px rgba(0,0,0,.25)}
        .pk img{display:block;width:176px;max-width:100%;height:auto;margin:0 auto 24px;border-radius:18px}
        .pk h1{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
        .pk label{display:block;margin-bottom:8px;font-size:14px;font-weight:700;color:${T.gray800}}
        .pk input{box-sizing:border-box;width:100%;height:54px;padding:0 16px;border:2px solid ${T.gray200};border-radius:12px;
          font:inherit;font-size:20px;font-weight:600;color:${T.gray800};background:${T.white};outline:none}
        .pk input::placeholder{font-weight:400;font-size:16px;color:${T.gray400}}
        .pk input:focus{border-color:${T.green};box-shadow:0 0 0 4px ${T.greenLt}}
        .pk input[aria-invalid="true"]{border-color:${T.red}}
        .pk .bantu{margin:8px 0 20px;font-size:13px;line-height:1.5;color:${T.gray600}}
        .pk button{width:100%;height:52px;border:0;border-radius:12px;font:inherit;font-size:16px;font-weight:700;
          background:${T.green};color:${T.white};cursor:pointer}
        .pk button:disabled{background:${T.gray200};color:${T.gray600};cursor:default}
        .pk button[aria-busy="true"]{background:${T.green};color:${T.white}}
        .pk button:focus-visible{outline:3px solid ${T.greenMid};outline-offset:3px}
        .pk .pesan{margin:0 0 16px;padding:12px 14px;border-radius:10px;font-size:13px;line-height:1.5;background:${T.redLt};color:#991B1B}
      `}</style>
      <form onSubmit={lanjut} noValidate>
        <img src="/logo.png" alt="" width="591" height="573" />
        <h1>ConsiQ</h1>
        {!online && <p className="pesan" role="status">Tidak ada internet. Sambungkan dulu untuk memilih perusahaan.</p>}
        <label htmlFor="kode">Kode perusahaan</label>
        <input id="kode" name="kode" value={kode} placeholder="Ketik kode Anda" autoFocus
          onChange={(e) => { setKode(bersihkan(e.target.value)); setGalat(""); }}
          autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="go"
          aria-invalid={!!galat} aria-describedby="bantu" />
        <p className="bantu" id="bantu">Kode diberikan oleh admin perusahaan Anda. Cukup diisi sekali di perangkat ini.</p>
        {galat && <p className="pesan" role="alert">{galat}</p>}
        <button type="submit" disabled={mati} aria-busy={sibuk}>{sibuk ? "Memeriksa kode…" : "Lanjut"}</button>
      </form>
    </main>
  );
}
