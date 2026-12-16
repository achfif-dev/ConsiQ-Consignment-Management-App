// Istilah "Produk" yang mengikuti Bidang Bisnis (mis. "Menu" untuk F&B,
// "Komoditas" untuk Pertanian). Dibaca sekali saat startup, sama seperti
// theme/tokens.js — Setup Wizard me-reload halaman setelah menyimpan.
import { loadAppConfig, getBusinessProfile } from "./appConfig";

export const PRODUK_LBL = getBusinessProfile(loadAppConfig().brand).produk;
export const produkLbl = PRODUK_LBL.toLowerCase();
