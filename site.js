// Panelden kaydedilen içerik ve ayarlar (yayin/site). Önbellek anında uygulanır.
(() => {
  let ham = '{}';
  try { ham = localStorage.getItem('site') || '{}'; } catch {}
  let v = {};
  try { v = JSON.parse(ham); } catch {}
  const a = v.ayar || {};
  const tema = () => {
    const h = new Date().getHours();
    const acik = a.mod === 'light' || ((a.mod || 'auto') === 'auto' && h >= (a.bas ?? 8) && h < (a.son ?? 18));
    document.documentElement.dataset.theme = acik ? 'light' : 'dark';
  };
  tema();
  setInterval(tema, 60000);

  const temizle = kok => {
    kok.querySelectorAll('script,iframe,object,embed').forEach(e => e.remove());
    kok.querySelectorAll('*').forEach(e => [...e.attributes].forEach(t => {
      if (/^on/i.test(t.name) || /^\s*javascript:/i.test(t.value)) e.removeAttribute(t.name);
    }));
  };

  window.siteUygula = () => {
    for (const e of v.ek || []) {
      const href = e.href || '#' + e.id;
      if (/^\s*javascript:/i.test(href)) continue;
      const l = Object.assign(document.createElement('a'), { href, textContent: e.ad });
      document.getElementById('memberLink')?.before(l);
      if (e.href) continue;
      const s = Object.assign(document.createElement('section'), { id: e.id, className: 'skills section' });
      s.innerHTML = '<div class="wrap"><div class="section-head"><div class="eyebrow"></div><h2 class="display"></h2></div></div>';
      s.querySelector('.eyebrow').textContent = s.querySelector('h2').textContent = e.ad;
      document.querySelector('main')?.append(s);
    }
    for (const [id, html] of Object.entries(v.html || {})) {
      const el = document.getElementById(id) || document.querySelector(id);
      if (!el) continue;
      const t = document.createElement('template');
      t.innerHTML = html; temizle(t.content);
      el.replaceChildren(t.content);
    }
    for (const id of a.gizli || []) {
      document.getElementById(id)?.setAttribute('hidden', '');
      document.querySelector(`#nav a[href="#${id}"]`)?.setAttribute('hidden', '');
    }
    for (const [href, ad] of Object.entries(a.menu || {})) {
      const l = document.querySelector(`#nav a[href="${href}"]`);
      if (l && ad) l.textContent = ad;
    }
    const marka = document.querySelector('.brand');
    if (marka && a.marka) {
      const [ilk, ...kalan] = a.marka.split(' ');
      marka.textContent = ilk + ' ';
      marka.appendChild(document.createElement('b')).textContent = kalan.join(' ');
    }
    if (a.baslik) document.title = a.baslik;
    if (a.aciklama) document.querySelector('meta[name=description]')?.setAttribute('content', a.aciklama);
    if (a.renk1) document.documentElement.style.setProperty('--pink', a.renk1);
  };

  // Güncel sürüm değiştiyse önbelleğe yazıp sayfayı bir kez yeniler
  import('/yayin.js').then(async y => {
    const yeni = (await y.bilgiAl('site'))?.json || '{}';
    if (yeni === ham) return;
    localStorage.setItem('site', yeni);
    location.reload();
  }).catch(e => console.warn('site:', e));
})();
