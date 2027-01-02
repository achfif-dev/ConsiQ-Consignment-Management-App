import React from "react";
import { Btn, Card } from "../../components/ui";
import { bukaTab } from "../../lib/bukaTab";
import { loadAppConfig, getBusinessProfile } from "../../config/appConfig";
import { L } from "../../config/istilah";
import { T } from "../../theme/tokens";

const PR = getBusinessProfile(loadAppConfig().brand).produk;

// Panduan perusahaan baru. Hilang sendiri setelah semua langkah terisi.
export function MulaiDiSini({ db, adaKontrol }) {
  const langkah = [
    { tab: "wilayah", judul: L("Buat wilayah"), beres: !!db.wilayah?.length },
    { tab: "rute", judul: L("Buat rute di dalam wilayah"), beres: !!db.rute?.length },
    { tab: "toko", judul: L("Daftarkan toko ke rute"), beres: !!db.toko?.length },
    { tab: "produk", judul: `Isi daftar ${PR.toLowerCase()}`, beres: !!db.produk?.some(p => p.aktif !== false) },
    { tab: "kontrol", judul: L("Catat kontrol pertama"), beres: adaKontrol },
  ];
  const berikut = langkah.findIndex(l => !l.beres);
  if (berikut < 0) return null;
  const selesai = langkah.filter(l => l.beres).length;
  return (
    <Card style={{ marginBottom: 20 }}>
      <div style={{ fontSize: 16, fontWeight: 700, color: T.gray800 }}>Mulai di sini</div>
      <div style={{ fontSize: 13, color: T.gray600, marginBottom: 8 }}>{selesai} dari {langkah.length} langkah selesai</div>
      {langkah.map((l, i) => (
        <div key={l.tab} style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 44, borderTop: `1px solid ${T.gray100}` }}>
          <span aria-hidden="true" style={{ width: 24, height: 24, flexShrink: 0, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 12, fontWeight: 700, background: l.beres ? T.green : T.greenLt, color: l.beres ? "#fff" : T.green }}>{l.beres ? "✓" : i + 1}</span>
          <span style={{ flex: 1, fontSize: 14, fontWeight: i === berikut ? 700 : 500, color: l.beres ? T.gray400 : T.gray800 }}>{l.judul}</span>
          {!l.beres && <Btn size="sm" variant={i === berikut ? "primary" : "secondary"} onClick={() => bukaTab(l.tab)}>Buka</Btn>}
        </div>
      ))}
    </Card>
  );
}
