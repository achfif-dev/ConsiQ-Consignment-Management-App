import React from "react";
import { RulesHelper } from "./RulesHelper";
import { loadAppConfig } from "../config/appConfig";
import { Btn } from "./ui/Primitives";
import { T } from "../theme/tokens";
import { perluBannerAkses } from "../lib/statusAkses";

// Muncul hanya bila server benar-benar menolak akun ini (lihat lib/statusAkses.js).
export function BannerAkses({ akses, userEmail, superAdminEmail, isSuperAdmin }) {
  if (!perluBannerAkses(akses, isSuperAdmin)) return null;
  const pemilik = isSuperAdmin || !superAdminEmail;
  const { firebase, brand } = loadAppConfig();

  return (
    <div style={{ background:pemilik ? T.redLt : T.orangeLt, borderRadius:10, padding:"12px 14px", marginBottom:12, fontSize:12, color:T.gray800, lineHeight:1.6 }}>
      {pemilik ? (
        <>
          <b>Server menolak akun {userEmail}: Firebase Rules belum cocok.</b>
          <div style={{ marginBottom:8 }}>
            Salin Rules di bawah, tempel di Firebase, klik Publish, lalu muat ulang.
            {!superAdminEmail && " Isi juga VITE_SUPER_ADMIN_EMAIL di konfigurasi build dengan email ini, lalu deploy ulang."}
          </div>
          <RulesHelper email={userEmail} firebase={firebase} brand={brand} />
        </>
      ) : (
        <div style={{ marginBottom:8 }}>
          <b>Akun Anda belum diberi akses.</b> Minta Admin mengubah peran Anda di tab Pengguna, lalu muat ulang.
        </div>
      )}
      <Btn size="sm" variant="secondary" onClick={()=>window.location.reload()} style={{ marginTop:8 }}>Muat ulang</Btn>
    </div>
  );
}
