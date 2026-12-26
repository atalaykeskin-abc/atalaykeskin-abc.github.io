// H04: panel-only preference. Never changes the public site's palette/theme keys.
(() => {
  'use strict';
  if (window.PanelAppearance) return;
  const root = document.documentElement, system = matchMedia('(prefers-color-scheme:dark)');
  let preference = null, painted = false;
  const valid = value => ['light','dark'].includes(value) ? value : null;
  try { preference = valid(localStorage.getItem('at-panel-theme')); } catch {}
  if (root.dataset.panelKind === 'member') {
    let language = new URL(location.href).searchParams.get('lang');
    if (!['tr','en'].includes(language)) { try { language = localStorage.getItem('uye-dil'); } catch {} }
    root.lang = language === 'en' ? 'en' : 'tr';
  }
  function update() {
    const value = preference || (system.matches ? 'dark' : 'light'), en = root.lang === 'en';
    root.dataset.panelTheme = value;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', value === 'dark' ? '#17131e' : '#f5f4f8');
    const button = document.getElementById('panel-theme');
    if (button) {
      button.setAttribute('role','switch'); button.setAttribute('aria-checked',String(value === 'dark'));
      button.setAttribute('aria-label',en ? (value === 'dark' ? 'Use light theme' : 'Use dark theme') : (value === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'));
      button.title = button.getAttribute('aria-label'); button.textContent = value === 'dark' ? '☀' : '☾';
    }
  }
  function toggle() { preference = root.dataset.panelTheme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('at-panel-theme',preference); } catch {} update(); }
  function paint() {
    update();
    if (painted || !document.body) return;
    painted = true;
    const button = document.getElementById('panel-theme'); if (button) button.addEventListener('click',toggle);
    // Visible shell stays intelligible even when the identity SDK cannot load.
    if (root.dataset.panelKind === 'member' && root.lang === 'en') {
      const shell = {skip:'Skip to workspace',eyebrow:'Atalay Keskin · Private workspace',title:'Member Area',subtitle:'Your resources and documents, on every screen.',home:'Visit website ↗',checking:'Checking your session and access…',connection:'The identity service is unavailable. Check your connection and reload.',retry:'Try again'};
      document.querySelectorAll('[data-i18n]').forEach(n => { if (shell[n.dataset.i18n]) n.textContent = shell[n.dataset.i18n]; });
      document.title = 'Member Area • Atalay Keskin';
      document.querySelectorAll('#member-home,#member-home-nav,.sidebar-brand').forEach(a => a.href = '/en/');
    }
  }
  window.PanelAppearance = Object.freeze({update,toggle});
  system.addEventListener('change',() => { if (!preference) update(); });
  window.addEventListener('storage',event => { if (event.key === 'at-panel-theme' || event.key === null) { preference = valid(event.newValue); update(); } });
  document.addEventListener('panel:language',update);
  update();
  if (document.readyState === 'loading') document.addEventListener('readystatechange',paint); else paint();
})();
