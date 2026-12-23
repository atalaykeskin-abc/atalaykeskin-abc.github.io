import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import {
  getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { rolAl, yetkiYeterli } from '/yetki.js';

const app = initializeApp({
  apiKey: 'AIzaSyA8qvTyta0azhben29olnyDLpGa0l5HST8',
  authDomain: 'keskintekno-11267.firebaseapp.com',
  projectId: 'keskintekno-11267',
  appId: '1:1043582548593:web:d3c1226920d772768879d0'
});
const auth = getAuth(app);
auth.languageCode = 'tr';
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account' });
const button = document.getElementById('account');
const message = document.getElementById('auth-message');
const menu = document.getElementById('menu');
const manageLink = document.getElementById('manageLink');

onAuthStateChanged(auth, user => {
  const name = user?.displayName?.split(' ')[0];
  button.textContent = user ? (name ? 'Çıkış yap · ' + name : 'Çıkış yap') : 'Google ile giriş yap';
  button.disabled = false;
  message.textContent = '';

  // Yönetim linki: sadece admin rolünde görünür
  if (manageLink) {
    const admin = user && yetkiYeterli(rolAl(user), 'admin');
    manageLink.hidden = !admin;
  }
});

button.addEventListener('click', async () => {
  button.disabled = true;
  message.textContent = '';
  try {
    if (auth.currentUser) await signOut(auth);
    else await signInWithPopup(auth, provider);
  } catch (error) {
    if (error.code === 'auth/popup-closed-by-user') return;
    message.textContent = error.code === 'auth/popup-blocked'
      ? 'Google ile giriş için açılır pencerelere izin verin.'
      : 'Oturum işlemi tamamlanamadı. Lütfen daha sonra tekrar deneyin.';
  } finally {
    button.disabled = false;
    if (menu && menu.getAttribute('aria-expanded') === 'true') menu.click();
  }
});
