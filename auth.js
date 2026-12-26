import {
  getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { appAl, rolAl, yetkiYeterli } from '/yetki.js';

const runtime = window.PortfolioRuntime;
if (runtime) {
  const auth = getAuth(appAl());
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  // Application lifetime: one subscription, independent of view remounts.
  const session = runtime.service('auth-session', () => {
    const state = {user: auth.currentUser, revision: 0};
    onAuthStateChanged(auth, user => {
      state.user = user; state.revision++;
      runtime.get('auth')?.refresh();
    });
    return state;
  });

  runtime.define('auth', scope => {
    const en = scope.context.language === 'en';
    auth.languageCode = en ? 'en' : 'tr';
    const button = document.getElementById('account'), message = document.getElementById('auth-message');
    const menu = document.getElementById('menu'), manageLink = document.getElementById('manageLink');
    const memberLink = document.getElementById('memberLink');
    if (!button || !message) return {refresh() {}};
    const logoutLabel = en ? 'Sign out' : 'Çıkış yap';
    let paint = 0, busy = false;
    const refresh = async () => {
      if (!scope.active) return;
      const ticket = ++paint, revision = session.revision, user = session.user;
      const name = user?.displayName?.split(' ')[0];
      button.textContent = name ? logoutLabel + ' · ' + name : logoutLabel;
      button.hidden = !user;
      if (memberLink) {
        memberLink.textContent = en ? (user ? 'Member area' : 'Sign in') : (user ? 'Üye Alanı' : 'Üye Girişi');
        memberLink.href = en ? '/uye/?lang=en' : '/uye/?lang=tr';
      }
      message.textContent = '';
      if (!manageLink) return;
      manageLink.hidden = true;
      if (!user) return;
      try {
        const role = await rolAl(user);
        if (!scope.active || ticket !== paint || revision !== session.revision || !manageLink.isConnected) return;
        manageLink.hidden = !yetkiYeterli(role, 'admin');
      } catch {
        if (scope.active && ticket === paint) manageLink.hidden = true;
      }
    };
    scope.on(button, 'click', async () => {
      if (busy) return;
      busy = true; button.disabled = true; message.textContent = '';
      try {
        if (auth.currentUser) await signOut(auth);
        else await signInWithPopup(auth, provider);
      } catch (error) {
        if (!scope.active || error.code === 'auth/popup-closed-by-user') return;
        message.textContent = error.code === 'auth/popup-blocked'
          ? (en ? 'Allow pop-ups to sign in with Google.' : 'Google ile giriş için açılır pencerelere izin verin.')
          : (en ? 'The sign-in operation could not be completed. Please try again later.' : 'Oturum işlemi tamamlanamadı. Lütfen daha sonra tekrar deneyin.');
      } finally {
        busy = false;
        if (scope.active) {
          button.disabled = false;
          if (menu?.getAttribute('aria-expanded') === 'true') menu.click();
        }
      }
    });
    scope.defer(() => {
      paint++; button.disabled = false; button.hidden = true; message.textContent = '';
      if (manageLink) manageLink.hidden = true;
    });
    refresh();
    return {refresh};
  });
  runtime.mount('auth');
}
