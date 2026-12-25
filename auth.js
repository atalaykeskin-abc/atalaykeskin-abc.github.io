import {
  getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { appAl, rolAl, yetkiYeterli } from '/yetki.js';

const app = appAl();
const auth = getAuth(app);
auth.languageCode = document.documentElement.lang === 'en' ? 'en' : 'tr';
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account' });

const button = document.getElementById('account');
const message = document.getElementById('auth-message');
const menu = document.getElementById('menu');
const manageLink = document.getElementById('manageLink');
const memberLink = document.getElementById('memberLink');
const en = document.documentElement.lang === 'en';
const logoutLabel = en ? 'Sign out' : 'Çıkış yap';

onAuthStateChanged(auth, async user => {
  const name = user?.displayName?.split(' ')[0];
  button.textContent = name ? logoutLabel + ' · ' + name : logoutLabel;
  button.hidden = !user;
  if (memberLink) memberLink.textContent = en ? (user ? 'Member area (TR)' : 'Sign in (TR)') : (user ? 'Üye Alanı' : 'Üye Girişi');
  message.textContent = '';

  if (manageLink) {
    if (!user) {
      manageLink.hidden = true;
    } else {
      const rol = await rolAl(user);
      manageLink.hidden = !yetkiYeterli(rol, 'admin');
    }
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
      ? (en ? 'Allow pop-ups to sign in with Google.' : 'Google ile giriş için açılır pencerelere izin verin.')
      : (en ? 'The sign-in operation could not be completed. Please try again later.' : 'Oturum işlemi tamamlanamadı. Lütfen daha sonra tekrar deneyin.');
  } finally {
    button.disabled = false;
    if (menu && menu.getAttribute('aria-expanded') === 'true') menu.click();
  }
});
