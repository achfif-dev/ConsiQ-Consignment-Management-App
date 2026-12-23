// Sinkron inkremental untuk toko & kontrol. Record TIDAK berubah; setiap tulisan juga menandai
// `_ubah/{tabel}/{id}` = waktu server (atomik). Saat dibuka, app hanya mengambil id yang
// penandanya >= kursor. Hapus ikut terbawa: penanda ada, record-nya null.
// Mati secara default. Nyalakan per klien dengan VITE_SINKRON_DELTA=1 SETELAH Rules baru terpasang.

export const DELTA_AKTIF = String(import.meta.env?.VITE_SINKRON_DELTA || "") === "1";
export const MARGIN_MS = 2 * 60 * 1000;
export const PENUH_TIAP_MS = 7 * 24 * 60 * 60 * 1000; // jaring pengaman (edit manual di Console, APK lama)
export const WAKTU_SERVER = { ".sv": "timestamp" };

export function tandaUntuk(path, aktif = DELTA_AKTIF) {
  if (!aktif) return null;
  const p = String(path || "").split("/");
  if (p[0] === "toko" && p[1]) return `_ubah/toko/${p[1]}`;
  if (p[0] === "kontrol" && p[1] && p[2]) return `_ubah/kontrol_${p[1]}/${p[2]}`;
  return null;
}

export const perluPenuh = ({ state, epoch, jumlahLokal, sekarang }) =>
  !state || state.epoch !== epoch || !jumlahLokal || sekarang - state.penuhAt > PENUH_TIAP_MS;

// Terapkan hasil ke array. `ubah` = { id: record | null }.
export function terapkanUbah(arr, ubah) {
  const map = new Map((arr || []).map((r) => [String(r.id), r]));
  for (const [id, rec] of Object.entries(ubah)) { if (rec == null) map.delete(id); else map.set(id, rec); }
  return [...map.values()];
}

// fb: { ref, onValue, onChildAdded, onChildChanged, query, orderByValue, startAt, db }
// terapkan({ penuh, data }) → Promise, selesai setelah salinan lokal tersimpan.
export function pasangDelta({ fb, base, path, tanda, epoch, simpanan, jumlahLokal, terlindung, terapkan, siap, galat, sekarang = () => Date.now() }) {
  let mati = false;
  const lepas = [];
  const sekali = (r) => new Promise((ok, gagal) => fb.onValue(r, (s) => ok(s.val()), gagal, { onlyOnce: true }));
  const acu = (p) => fb.ref(fb.db, `${base}/${p}`);

  const ikuti = (state) => {
    if (mati) return;
    const q = fb.query(acu(`_ubah/${tanda}`), fb.orderByValue(), fb.startAt(state.kursor));
    let antre = {}, maks = 0, tunda = null, jalan = Promise.resolve();
    const proses = () => {
      const ids = Object.keys(antre), sampai = maks;
      antre = {};
      jalan = jalan.then(async () => {
        const hasil = await Promise.all(ids.map(async (id) => [id, await sekali(acu(`${path}/${id}`))]));
        const lindung = await terlindung(); // edit lokal yang belum terkirim tidak boleh ditimpa
        if (mati) return;
        await terapkan({ penuh: false, data: Object.fromEntries(hasil.filter(([id]) => !lindung.has(id))) });
        state = { ...state, kursor: Math.max(state.kursor, sampai - MARGIN_MS) };
        await simpanan.tulis(state);
      }).catch(galat); // kursor tidak maju → diulang saat dibuka lagi
    };
    const terima = (s) => {
      antre[s.key] = true; maks = Math.max(maks, Number(s.val()) || 0);
      clearTimeout(tunda); tunda = setTimeout(proses, 300);
    };
    lepas.push(fb.onChildAdded(q, terima, galat), fb.onChildChanged(q, terima, galat), () => clearTimeout(tunda));
  };

  (async () => {
    const state = await simpanan.baca();
    if (mati) return;
    const jumlah = jumlahLokal();
    if (jumlah) siap(); // salinan lokal langsung bisa dipakai
    if (!perluPenuh({ state, epoch, jumlahLokal: jumlah, sekarang: sekarang() })) return ikuti(state);
    const mulai = sekarang();
    const data = (await sekali(acu(path))) || {}; // utuh atau tidak sama sekali
    if (mati) return;
    await terapkan({ penuh: true, data, lindung: await terlindung() });
    const baru = { epoch, kursor: mulai - MARGIN_MS, penuhAt: mulai };
    await simpanan.tulis(baru);
    siap(); ikuti(baru);
  })().catch(galat);

  return () => { mati = true; lepas.forEach((f) => typeof f === "function" && f()); };
}
