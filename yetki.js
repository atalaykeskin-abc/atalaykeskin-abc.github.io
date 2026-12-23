import { getAuth, GoogleAuthProvider } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';

// ── YETKİLENDİRME LİSTESİ ─────────────────────────────
// e-posta (küçük harf) → rol
export const YETKILER = {
  'atalaykeskin@gmail.com': 'admin',          // tam yetki
  // 'ornek@firma.com': 'uye',                  // standart üye
  // 'misafir@ornek.com': 'misafir',            // sadece görüntüleme
};

export const ROL_ACIKLAMA = { admin:'Yönetici', uye:'Üye', misafir:'Misafir' };

export function rolAl(user){
  if(!user?.email) return null;
  return YETKILER[user.email.toLowerCase()] ?? null;
}

export function yetkiYeterli(rol, gereken='uye'){
  const sira={misafir:1,uye:2,admin:3};
  return !!rol && sira[rol]>=sira[gereken];
}

let _auth=null;
export function authAl(app){
  if(!_auth){ _auth=getAuth(app); _auth.languageCode='tr'; }
  return _auth;
}
export const provider=new GoogleAuthProvider();
provider.setCustomParameters({prompt:'select_account'});
