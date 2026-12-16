// Migrasi sekali jalan: kunci localStorage lama berawalan "gwg_" / "gwg." /
// "gwg-" disalin ke awalan baru "consiq_" / "consiq." / "consiq-", lalu yang
// lama dihapus. Tujuannya supaya pengaturan lokal (filter, posisi tombol,
// status backup otomatis, dsb.) tidak hilang setelah penamaan diganti.
// Nama database IndexedDB ("gwg_offline_db", "gwg_foto_db") SENGAJA tidak
// diganti agar antrean tulis offline yang belum terkirim tidak yatim.
// Modul ini harus di-import paling awal di main.jsx.
try {
  const lama = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && /^gwg[_.-]/.test(k)) lama.push(k);
  }
  lama.forEach(k => {
    const baru = k.replace(/^gwg/, "consiq");
    try {
      if (localStorage.getItem(baru) === null) localStorage.setItem(baru, localStorage.getItem(k));
      localStorage.removeItem(k);
    } catch { /* kuota penuh / diblokir — abaikan, kunci lama dibiarkan */ }
  });
} catch { /* localStorage tidak tersedia */ }
