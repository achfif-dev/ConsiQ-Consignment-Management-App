import React, { useState } from "react";
import { Btn } from "./ui/Primitives";
import { T } from "../theme/tokens";
import { buildRules, emailValid } from "../lib/rulesBuilder";

function linkRules(firebase) {
  const instance = String(firebase?.databaseURL || "").replace(/^https:\/\//, "").split(".")[0];
  return firebase?.projectId && instance
    ? `https://console.firebase.google.com/project/${firebase.projectId}/database/${instance}/rules`
    : "https://console.firebase.google.com/";
}

function teksEnv(email, firebase, brand) {
  const f = firebase || {};
  const baris = {
    VITE_FIREBASE_API_KEY: f.apiKey,
    VITE_FIREBASE_AUTH_DOMAIN: f.authDomain,
    VITE_FIREBASE_DATABASE_URL: f.databaseURL,
    VITE_FIREBASE_PROJECT_ID: f.projectId,
    VITE_FIREBASE_STORAGE_BUCKET: f.storageBucket,
    VITE_FIREBASE_MESSAGING_SENDER_ID: f.messagingSenderId,
    VITE_FIREBASE_APP_ID: f.appId,
    VITE_SUPER_ADMIN_EMAIL: String(email || "").trim().toLowerCase(),
    VITE_APP_COMPANY_NAME: brand?.companyName,
    VITE_APP_SHORT_NAME: brand?.appName,
  };
  return Object.entries(baris).map(([k, v]) => `${k}=${v || ""}`).join("\n");
}

export function RulesHelper({ email, firebase, brand, tampilkanEnv }) {
  const [pesan, setPesan] = useState("");
  const [manual, setManual] = useState("");

  async function salin(buatTeks, sukses) {
    let teks = "";
    try {
      teks = await buatTeks();
      await navigator.clipboard.writeText(teks);
      setManual(""); setPesan(sukses);
    } catch (e) {
      setManual(teks);
      setPesan(teks ? "Tidak bisa menyalin otomatis. Salin manual dari kotak di bawah." : e.message);
    }
  }

  const buatRules = async () => {
    const tpl = (await import("../../firebase-rules/database.rules.template.json?raw")).default;
    return buildRules(tpl, email);
  };

  if (!emailValid(email)) return <div style={{ fontSize:12 }}>Isi email Super Admin untuk membuat Rules.</div>;

  return (
    <div style={{ fontSize:12, color:T.gray700, lineHeight:1.7 }}>
      <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
        <Btn size="sm" onClick={()=>salin(buatRules, "Rules tersalin. Buka Firebase, hapus isi lama, tempel, lalu Publish.")}>Salin Rules</Btn>
        {tampilkanEnv && (
          <Btn size="sm" variant="secondary" onClick={()=>salin(async()=>teksEnv(email, firebase, brand), "Variabel tersalin. Tempel ke konfigurasi environment build (secret ENV di GitHub), lalu deploy ulang.")}>Salin variabel environment</Btn>
        )}
        <a href={linkRules(firebase)} target="_blank" rel="noreferrer" style={{ alignSelf:"center", color:T.green, fontWeight:700 }}>Buka Firebase Rules ↗</a>
      </div>
      {pesan && <div style={{ marginTop:6 }}>{pesan}</div>}
      {manual && <textarea readOnly value={manual} onFocus={e=>e.target.select()} rows={6} style={{ width:"100%", marginTop:6, fontSize:10 }} />}
    </div>
  );
}
