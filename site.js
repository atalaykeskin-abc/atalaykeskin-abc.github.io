// Panelden kaydedilen içerik ve ayarlar (yayin/site). Önbellek anında uygulanır.
(() => {
  const runtime = window.PortfolioRuntime;
  if (!runtime) { window.siteUygula = () => {}; return; }
  const init = scope => {
  // THEME-BOOT
  let ham = '{}';
  try { ham = localStorage.getItem('site') || '{}'; } catch {}
  let v = {};
  try { v = JSON.parse(ham); } catch {}
  if (!v || typeof v !== 'object' || Array.isArray(v)) v = {};
  const en = scope.context.language === 'en';
  const icerik = en ? (v.diller?.en || {}) : v;
  const a = { ...(v.ayar || {}) };
  // Tema/logo ortak; metin, menü etiketleri ve SEO her dilde ayrıdır.
  if (en) for (const k of ['baslik', 'aciklama', 'menu']) {
    delete a[k];
    if (icerik.ayar?.[k] !== undefined) a[k] = icerik.ayar[k];
  }
  // Panel varsayılanı korunur; ziyaretçi tercihi yalnız bu tarayıcıya kaydedilir.
  let paletSecimi = null;
  try { paletSecimi = localStorage.getItem('palet'); } catch {}
  const paletUygula = () => {
    const palet = ['yesil', 'amblem'].includes(paletSecimi) ? paletSecimi : (a.palet === 'amblem' ? 'amblem' : 'yesil');
    document.documentElement.dataset.palette = palet;
    document.querySelectorAll('[data-visitor-palette]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.visitorPalette === palet)));
  };
  paletUygula();
  let secim = null;
  try { secim = JSON.parse(localStorage.getItem('tema')); } catch {}
  const tema = () => {
    const h = new Date().getHours();
    const oto = a.mod === 'light' || ((a.mod || 'auto') === 'auto' && h >= (a.bas ?? 8) && h < (a.son ?? 18)) ? 'light' : 'dark';
    // Ziyaretçinin seçimi, otomatik tema değişene veya 12 saat geçene kadar geçerli
    const gecerli = secim && secim.oto === oto && Date.now() - secim.zaman < 43200000;
    document.documentElement.dataset.theme = gecerli ? secim.tema : oto;
    const koyu = document.documentElement.dataset.theme === 'dark';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', document.documentElement.dataset.palette === 'amblem' ? (koyu ? '#231c2c' : '#fffdfb') : (koyu ? '#142d3b' : '#ffffff'));
    document.getElementById('tema-btn')?.setAttribute('aria-checked', String(document.documentElement.dataset.theme === 'dark'));
    return oto;
  };
  tema();
  scope.every(tema, 60000);
  // THEME-END

  // Only confirmed public publications are cached by the editor/migration tool.
  // Reload instead of applying a second account's/editor's DOM in place.
  scope.on(window, 'storage', event => {
    if (event.key !== 'site' || !event.newValue || event.newValue === ham) return;
    try { const value = JSON.parse(event.newValue); if (value && typeof value === 'object' && !Array.isArray(value)) location.reload(); } catch {}
  });

  const temizle = kok => {
    kok.querySelectorAll('script,iframe,object,embed').forEach(e => e.remove());
    kok.querySelectorAll('*').forEach(e => [...e.attributes].forEach(t => {
      if (/^on/i.test(t.name) || /^\s*javascript:/i.test(t.value)) e.removeAttribute(t.name);
    }));
  };

  const temaDugmesi = () => {
    let yer = document.getElementById('footer-preferences');
    // Panelde saklanan eski Alt bilgi HTML'sinde yeni alan bulunmayabilir.
    // Özel metin ve bağlantıları silmeden, ayarlardan sonra yeniden oluştur.
    if (!yer) {
      const alt = document.querySelector('.footer');
      if (!alt) return;
      let satir = alt.querySelector('.foot') || alt.querySelector('.wrap');
      if (!satir) {
        satir = Object.assign(document.createElement('div'), { className: 'wrap foot' });
        alt.append(satir);
      } else satir.classList.add('foot');
      yer = Object.assign(document.createElement('div'), { id: 'footer-preferences', className: 'footer-preferences' });
      yer.setAttribute('role', 'group');
      yer.setAttribute('aria-label', en ? 'Appearance preferences' : 'Görünüm tercihleri');
      satir.append(yer);
    }
    if (document.getElementById('tema-btn')) return;
    const etiket = Object.assign(document.createElement('span'), { className: 'preferences-label', textContent: en ? 'Appearance' : 'Görünüm' });
    yer.append(etiket);
    scope.defer(() => etiket.remove());
    for (const [id, ad] of [['yesil', en ? 'Green / petrol palette' : 'Yeşil / petrol paleti'], ['amblem', en ? 'Emblem · purple / gold palette' : 'Amblem · mor / altın paleti']]) {
      const p = Object.assign(document.createElement('button'), { type: 'button', className: 'palette-swatch', title: ad });
      p.dataset.visitorPalette = id;
      p.setAttribute('aria-label', ad);
      scope.on(p, 'click', () => {
        paletSecimi = id;
        try { localStorage.setItem('palet', id); } catch {}
        paletUygula(); tema();
      });
      yer.append(p);
      scope.defer(() => p.remove());
    }
    paletUygula();
    const b = Object.assign(document.createElement('button'), { id: 'tema-btn', type: 'button' });
    b.setAttribute('role', 'switch');
    b.setAttribute('aria-label', en ? 'Dark theme' : 'Koyu tema');
    b.title = en ? 'Switch light / dark theme' : 'Açık / koyu tema değiştir';
    b.innerHTML = '<svg class="gunes" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1.5v3M12 19.500v3M1.5 12h3M19.500 12h3M4.6 4.6l2.100 2.100M17.300 17.300l2.100 2.100M4.6 19.400l2.100-2.100M17.300 6.700l2.100-2.100"/></svg>' +
      '<svg class="ay" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3a9.500 9.500 0 1 0 10 12.500A8 8 0 0 1 11 3z"/><path d="m18 3 1.200 2.600 2.800.4-2 2 .5 2.800L18 9.500l-2.500 1.300.5-2.800-2-2 2.800-.4z"/></svg><span></span>';
    scope.on(b, 'click', () => {
      const yeni = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      secim = { tema: yeni, oto: tema(), zaman: Date.now() };
      try { localStorage.setItem('tema', JSON.stringify(secim)); } catch {}
      tema();
    });
    yer.append(b);
    scope.defer(() => b.remove());
    tema();
  };

  // Ekranda görünen bölümün menü bağlantısını işaretler
  const menuIzle = () => {
    const linkler = [...document.querySelectorAll('#nav a[href^="#"]')];
    let son = 0;
    const sec = () => {
      let aktif;
      for (const l of linkler) {
        const b = document.getElementById(l.hash.slice(1));
        if (b && !b.hidden && b.getBoundingClientRect().top <= 120) aktif = l;
      }
      // Sayfanın en altında son görünen bölüm seçilir
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2)
        aktif = linkler.filter(l => !l.hidden).pop();
      linkler.forEach(l => l === aktif ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
    };
    scope.on(window, 'scroll', () => {
      if (son) return;
      son = scope.frame(() => { son = 0; sec(); });
    }, { passive: true });
    scope.on(window, 'resize', sec);
    scope.on(window, 'load', sec);
    sec();
  };

  let applied = false;
  const apply = () => {
    if (!scope.active || applied) return;
    applied = true;
    // Eski panelin iletişim HTML'si değişse de erişim kontrolleri kaybolmasın.
    const erisim = document.getElementById('contact-access');
    for (const e of icerik.ek || []) {
      const href = e.href || '#' + e.id;
      if (/^\s*javascript:/i.test(href)) continue;
      const l = Object.assign(document.createElement('a'), { href, textContent: e.ad });
      document.getElementById('nav')?.append(l);
      scope.defer(() => l.remove());
      if (e.href) continue;
      const s = Object.assign(document.createElement('section'), { id: e.id, className: 'skills section' });
      s.innerHTML = '<div class="wrap"><div class="section-head"><div class="eyebrow"></div><h2 class="display"></h2></div></div>';
      s.querySelector('.eyebrow').textContent = s.querySelector('h2').textContent = e.ad;
      document.querySelector('main')?.append(s);
      scope.defer(() => s.remove());
    }
    for (const [id, html] of Object.entries(icerik.html || {})) {
      const el = document.getElementById(id) || document.querySelector(id);
      if (!el) continue;
      const t = document.createElement('template');
      t.innerHTML = html; temizle(t.content);
      el.replaceChildren(t.content);
    }
    if (erisim && !erisim.isConnected) {
      const iletisim = document.getElementById('iletisim');
      iletisim?.querySelectorAll('#memberLink, #manageLink, #account, #auth-message, #contact-access').forEach(e => e.remove());
      (iletisim?.querySelector('.wrap') || iletisim)?.append(erisim);
    }
    temaDugmesi();
    for (const id of a.gizli || []) {
      for (const node of [document.getElementById(id), document.querySelector(`#nav a[href="#${id}"]`)]) {
        if (!node) continue;
        const hidden = node.hidden;
        node.hidden = true;
        scope.defer(() => { node.hidden = hidden; });
      }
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
    // Amblem: ayar yoksa varsayılan dosya, boş metin ise gizli
    const resim = (kap, src, sinif, onde) => {
      if (!kap || src === '') return;
      const i = Object.assign(document.createElement('img'), { src, className: sinif, alt: sinif === 'amblem' ? '' : (en ? 'Keskin Tekno — Mechanical Engineer emblem' : 'Keskin Tekno amblemi') });
      const key=sinif==='amblem'?'amblemMedya':'gorselMedya';if(a[key])i.dataset.medya=a[key];
      onde ? kap.prepend(i) : kap.append(i);
      scope.defer(() => i.remove());
    };
    resim(marka, a.amblem ?? '/amblem.png', 'amblem', true);
    resim(document.getElementById('iletisim'), a.gorsel ?? '/amblem-buyuk.webp', 'amblem-buyuk');
    // Paylaşılan görseller dil klasörüne değil site köküne göre çözülür.
    // Eski panel/önbellek kayıtlarındaki göreli yolları da düzeltir; veriyi değiştirmez.
    document.querySelectorAll('img[src]').forEach(img => {
      const src = img.getAttribute('src');
      if (!src || /^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(src)) return;
      const url = new URL(src, location.origin + '/');
      img.setAttribute('src', url.pathname + url.search + url.hash);
    });
    // Eski panel metinlerindeki varsayılan belge bağlantılarını da diline uygun tut.
    // Kullanıcının farklı bir adrese verdiği özel bağlantılara dokunulmaz.
    document.querySelectorAll('#top a[href], #hakkimda a[href]').forEach(link => {
      let url;
      try { url = new URL(link.getAttribute('href'), location.href); } catch { return; }
      if (url.origin !== location.origin) return;
      const cv = ['/cv', '/cv/', '/atalay-keskin-cv-2026.pdf', '/atalay-keskin-cv-tr.pdf', '/en/atalay-keskin-cv-en.pdf'].includes(url.pathname);
      const detayPDF = ['/atalay-keskin-ozgecmis-tr.pdf', '/en/atalay-keskin-resume-en.pdf'].includes(url.pathname);
      const katalog = ['/katalog', '/katalog/', '/en/katalog', '/en/katalog/', '/katalog/Atalay-Keskin.pdf', '/en/atalay-keskin-catalogue-en.pdf'].includes(url.pathname);
      if (!cv && !detayPDF && !katalog) return;
      const detay = detayPDF || (cv && Boolean(link.closest('#hakkimda')));
      link.href = katalog ? (en ? '/en/katalog/' : '/katalog/')
        : detay ? (en ? '/en/atalay-keskin-resume-en.pdf' : '/atalay-keskin-ozgecmis-tr.pdf')
        : en ? '/en/atalay-keskin-cv-en.pdf' : '/cv/';
      link.type = katalog || (!en && !detay) ? 'text/html' : 'application/pdf';
      link.target = katalog ? '_self' : '_blank'; link.rel = 'noopener noreferrer';
      if (katalog) link.removeAttribute('download');
      const eski = link.textContent.trim();
      if (en && ['CV (Turkish PDF) ↗', 'CV (Turkish PDF)', 'Özgeçmiş ↗'].includes(eski)) link.textContent = 'CV (PDF) ↗';
      if (en && ['Detailed CV (Turkish)', 'Detailed CV', 'Ayrıntılı Özgeçmiş'].includes(eski)) link.textContent = 'Detailed résumé (PDF)';
      if (en && ['Catalogue (Turkish) ↗', 'Catalogue (PDF) ↗', 'Kataloğu inceleyin ↗'].includes(eski)) link.textContent = 'Catalogue ↗';
    });
    if(document.querySelector('img[data-medya]'))import('/medya.js?v=20261226-h02').then(m=>{if(scope.active)scope.defer(m.resimleriUygula());}).catch(()=>{});
    import('/belge-yayin.js?v=20261226-h02').then(m=>{if(scope.active)return m.belgeBaglantilariniKur(()=>scope.active);}).catch(()=>{});
    if (a.baslik) document.title = a.baslik;
    if (a.aciklama) document.querySelector('meta[name=description]')?.setAttribute('content', a.aciklama);
    // Tarayıcıda panel başlığı/açıklaması ile paylaşım metinleri aynı kaynaktan gelir.
    for (const key of ['og:title', 'twitter:title']) document.querySelector(`meta[property="${key}"],meta[name="${key}"]`)?.setAttribute('content', document.title);
    const aciklama = document.querySelector('meta[name=description]')?.content;
    if (aciklama) for (const key of ['og:description', 'twitter:description']) document.querySelector(`meta[property="${key}"],meta[name="${key}"]`)?.setAttribute('content', aciklama);
    if (a.renk1) document.documentElement.style.setProperty('--pink', a.renk1);
    menuIzle();
  };

  // Güncel sürüm değiştiyse önbelleğe yazıp sayfayı bir kez yeniler
  runtime.service('public-publication', () => import('/yayin.js').then(y => y.bilgiAl('site'))).then(kayit => {
    if (!scope.active) return;
    const yeni = kayit?.json || '{}';
    if (yeni === ham) return;
    try { localStorage.setItem('site', yeni); location.reload(); }
    catch (e) { console.warn('Site cache unavailable:', e); }
  }).catch(e => { if (scope.active) console.warn('site:', e); });
  return {apply};
  };
  runtime.define('site', init);
  window.siteUygula = () => runtime.mount('site')?.apply();
  runtime.mount('site'); // Tema ilk boyamadan önce; DOM uygulaması alttaki siteUygula() çağrısında.
})();
