import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getAuth, GoogleAuthProvider } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {
  getFirestore, doc, getDoc, setDoc, deleteDoc, collection, getDocs,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyA8qvTyta0azhben29olnyDLpGa0l5HST8',
  authDomain: 'keskintekno-11267.firebaseapp.com',
  projectId: 'keskintekno-11267',
  appId: '1:1043582548593:web:d3c1226920d772768879d0'
};

export const ROL_ACIKLAMA = { admin: 'Yönetici', uye: 'Üye', misafir: 'Misafir' };
export const ROLLER = ['admin', 'uye', 'misafir'];

const SIRA = { misafir: 1, uye: 2, admin: 3 };
const COL = 'yetkiler';

let _app = null;
let _auth = null;
let _db = null;
const _rolCache = new Map();

export function appAl() {
  if (!_app) {
    _app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
  }
  return _app;
}

export function authAl() {
  if (!_auth) {
    _auth = getAuth(appAl());
    _auth.languageCode = 'tr';
  }
  return _auth;
}

export function dbAl() {
  if (!_db) _db = getFirestore(appAl());
  return _db;
}

export const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account' });

export function emailKey(email) {
  return String(email || '').trim().toLowerCase();
}

export function yetkiYeterli(rol, gereken = 'uye') {
  return !!rol && (SIRA[rol] || 0) >= (SIRA[gereken] || 99);
}

export async function rolAl(user) {
  if (!user?.email) return null;
  const key = emailKey(user.email);
  const cached = _rolCache.get(key);
  if (cached && Date.now() - cached.ts < 30_000) return cached.role;

  try {
    const snap = await getDoc(doc(dbAl(), COL, key));
    const role = snap.exists() ? (snap.data().role || null) : null;
    if (role && !ROLLER.includes(role)) {
      _rolCache.set(key, { role: null, ts: Date.now() });
      return null;
    }
    _rolCache.set(key, { role, ts: Date.now() });
    return role;
  } catch (e) {
    console.warn('rolAl:', e?.code || e);
    return null;
  }
}

export function rolOnbellekTemizle(email) {
  if (email) _rolCache.delete(emailKey(email));
  else _rolCache.clear();
}

export async function yetkiListesi() {
  const snap = await getDocs(collection(dbAl(), COL));
  return snap.docs
    .map(d => {
      const data = d.data();
      return {
        id: d.id,
        email: data.email || d.id,
        role: data.role || null,
        not: data.not || '',
        updatedAt: data.updatedAt?.toDate?.() || null
      };
    })
    .sort((a, b) => a.email.localeCompare(b.email, 'tr'));
}

export async function yetkiKaydet({ email, role, not = '' }) {
  const key = emailKey(email);
  if (!key || !ROLLER.includes(role)) throw new Error('Geçersiz e-posta veya rol');
  await setDoc(
    doc(dbAl(), COL, key),
    {
      email: key,
      role,
      not: String(not || '').slice(0, 200),
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
  rolOnbellekTemizle(key);
}

export async function yetkiSil(email) {
  const key = emailKey(email);
  if (!key) throw new Error('Geçersiz e-posta');
  await deleteDoc(doc(dbAl(), COL, key));
  rolOnbellekTemizle(key);
}
