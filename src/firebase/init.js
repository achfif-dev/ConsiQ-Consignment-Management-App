import { initializeApp } from "firebase/app";
import {
  getDatabase, ref, set, get, onValue, onChildAdded, onChildChanged,
  onChildRemoved, off, onDisconnect, serverTimestamp, remove, goOffline, goOnline, enableLogging, forceLongPolling, update, query, orderByValue, startAt,
} from "firebase/database";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signInWithCredential,
  signOut, onAuthStateChanged, initializeAuth, indexedDBLocalPersistence,
} from "firebase/auth";
import { Capacitor } from "@capacitor/core";
import { FIREBASE_CONFIG, FIREBASE_CONFIGURED } from "./config";

// ─────────────────────────────────────────────
//  FIREBASE SDK LOADER — inisialisasi Firebase (app + database + auth)
// ─────────────────────────────────────────────
export let firebaseApp = null, firebaseDB = null, firebaseAuth = null;
export let firebaseReady = false;

export async function initFirebase() {
  if (firebaseReady) return true;
  if (!FIREBASE_CONFIGURED) return false;
  try {
    // Tidak ada lagi network fetch di sini — semua modul Firebase sudah
    // ter-bundle sejak build time (lihat import di bagian atas file).
    // Long-polling HANYA bila diminta eksplisit (localStorage "consiq.forceLP" = "1").
    // Default WebSocket: long-polling mengirim data dalam potongan ~1,8 KB sehingga
    // tulisan besar jauh lebih lambat. Harus dipanggil SEBELUM getDatabase().
    try {
      if (localStorage.getItem("consiq.forceLP") === "1") forceLongPolling();
    } catch { /* abaikan */ }
    firebaseApp = initializeApp(FIREBASE_CONFIG);
    firebaseDB = { db: getDatabase(firebaseApp), ref, set, get, onValue, onChildAdded, onChildChanged, onChildRemoved, off, onDisconnect, serverTimestamp, remove, goOffline, goOnline, enableLogging, update, query, orderByValue, startAt };
    // iOS (capacitor://localhost): getAuth() ikut memuat resolver popup/redirect yang menggantung
    // di WKWebView, sehingga onAuthStateChanged tidak pernah terpanggil.
    const auth = Capacitor.getPlatform() === "ios"
      ? initializeAuth(firebaseApp, { persistence: indexedDBLocalPersistence })
      : getAuth(firebaseApp);
    firebaseAuth = { auth, GoogleAuthProvider, signInWithPopup, signInWithCredential, signOut, onAuthStateChanged };
    firebaseReady = true;
    return true;
  } catch (e) {
    console.warn("Firebase init failed:", e);
    return false;
  }
}

// ─────────────────────────────────────────────
//  UTILITY HOOKS
// ─────────────────────────────────────────────
