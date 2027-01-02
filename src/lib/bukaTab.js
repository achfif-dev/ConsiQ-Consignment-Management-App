// Minta App pindah tab dari komponen mana pun (App tetap memeriksa hak akses).
export const EVENT_BUKA_TAB = "consiq:buka-tab";
export const bukaTab = (tab) => window.dispatchEvent(new CustomEvent(EVENT_BUKA_TAB, { detail: tab }));
