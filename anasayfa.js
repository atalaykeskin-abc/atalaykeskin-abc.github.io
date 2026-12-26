// Türkçe ve İngilizce ana sayfalarda ortak, dil duyarlı arayüz.
(() => {
  'use strict';
  const runtime = window.PortfolioRuntime;
  if (!runtime) return;
  const init = scope => {
  document.documentElement.classList.add('portfolio-ui-ready');
  scope.defer(() => document.documentElement.classList.remove('portfolio-ui-ready', 'motion-ready'));
  const en = scope.context.language === 'en';
  const words = en
    ? { open: 'Open menu', close: 'Close menu', count: n => `${n} ${n === 1 ? 'item' : 'items'} shown.` }
    : { open: 'Menüyü aç', close: 'Menüyü kapat', count: n => `${n} çalışma gösteriliyor.` };
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
  const menu = document.getElementById('menu'), nav = document.getElementById('nav');
  const close = () => {
    nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false');
    menu.textContent = '☰'; menu.setAttribute('aria-label', words.open);
  };
  scope.on(menu, 'click', () => {
    const opened = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(opened));
    menu.textContent = opened ? '✕' : '☰';
    menu.setAttribute('aria-label', opened ? words.close : words.open);
  });
  nav.querySelectorAll('a').forEach(a => scope.on(a, 'click', close));
  scope.on(document, 'keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { close(); menu.focus(); }
  });
  scope.on(matchMedia('(min-width:1221px)'), 'change', e => { if (e.matches) close(); });
  scope.defer(close);
  // #top görünürken yalnız amblem; giriş bölümü menünün altından çıktığında tam marka.
  // Brand içeriği silinmez: panelden gelen marka metni ve mevcut logo aynen korunur.
  const bar = document.getElementById('site-header'), hero = document.getElementById('top');
  if (bar && hero) {
    const brand = bar.querySelector('.brand');
    let queued = false, measureHeight = true;
    const syncBrand = () => {
      queued = false;
      if (measureHeight) {
        measureHeight = false;
        const previous = bar.dataset.heroMode;
        bar.dataset.heroMode = 'full';
        const height = bar.querySelector('.nav-inner')?.getBoundingClientRect().height;
        if (height) bar.style.setProperty('--nav-full-height', `${height}px`);
        bar.dataset.heroMode = previous;
      }
      const logo = brand?.querySelector('img.amblem');
      const usableLogo = logo?.getAttribute('src') && !(logo.complete && !logo.naturalWidth);
      const anchorInset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const boundary = Math.max(bar.getBoundingClientRect().bottom, anchorInset);
      const inHero = usableLogo && !hero.hidden && getComputedStyle(hero).display !== 'none'
        && hero.getBoundingClientRect().bottom > boundary + 1;
      const mode = inHero ? 'logo' : 'full';
      if (bar.dataset.heroMode !== mode) bar.dataset.heroMode = mode;
    };
    const queueBrand = () => {
      if (queued) return;
      queued = true; scope.frame(syncBrand);
    };
    const remeasureBrand = () => { measureHeight = true; queueBrand(); };
    scope.on(window, 'scroll', queueBrand, { passive: true });
    scope.on(window, 'resize', remeasureBrand);
    scope.on(window, 'load', remeasureBrand);
    scope.on(window, 'pageshow', remeasureBrand);
    scope.defer(() => { bar.dataset.heroMode = 'full'; });
    if ('ResizeObserver' in window) {
      const observer = scope.observe(new ResizeObserver(remeasureBrand));
      observer.observe(hero); observer.observe(bar);
    }
    const logo = brand?.querySelector('img.amblem');
    scope.on(logo, 'load', remeasureBrand);
    scope.on(logo, 'error', remeasureBrand);
    syncBrand();
  }
  const cards = [...document.querySelectorAll('.project')];
  const status = document.getElementById('project-status');
  const updateCount = () => { if (status) status.textContent = words.count(cards.filter(c => !c.hidden).length); };
  updateCount();
  document.querySelectorAll('[data-filter]').forEach(btn => scope.on(btn, 'click', () => {
    const type = btn.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    cards.forEach(c => {
      c.hidden = type === 'featured'
        ? c.dataset.featured !== 'true'
        : type !== 'all' && c.dataset.category !== type;
    });
    updateCount();
  }));
  const reveal = [...document.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    document.documentElement.classList.add('motion-ready');
    const obs = scope.observe(new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting && scope.active) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    }), { threshold: .08 }));
    reveal.forEach(e => obs.observe(e));
  } else reveal.forEach(e => e.classList.add('visible'));

  // Dil geçişi: toplam sayfa yüksekliği değil, aynı bölüm/kart içindeki okuma yeri.
  // Ayrı TR/EN adresleri ve normal yeni-sekme davranışı korunur.
  let capture = () => null, restore = () => {};
  const dilLinkleri = [...document.querySelectorAll('.language-link')];
  if (dilLinkleri.length) {
    const anahtar = 'portfolio-language-position';
    const sinirla = x => Math.max(0, Math.min(1, Number(x) || 0));
    const pay = () => Math.max(bar?.getBoundingClientRect().bottom || 0, parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + 12;
    const gorunur = e => e && !e.hidden && e.getBoundingClientRect().height > 0;
    const bolumler = () => [...document.querySelectorAll('main section[id], .footer')].filter(gorunur);
    const adaylar = alan => [...alan.querySelectorAll('[id], [data-case], [data-career], [data-skill], [data-education], .project')].filter(gorunur);
    const konum = () => {
      const p = pay(), alanlar = bolumler();
      const alan = alanlar.find(e => { const r = e.getBoundingClientRect(); return r.top <= p && r.bottom > p; }) || alanlar.filter(e => e.getBoundingClientRect().top <= p).pop() || alanlar[0];
      if (!alan) return null;
      const a = alan.getBoundingClientRect();
      const hedef = adaylar(alan).filter(e => { const r = e.getBoundingClientRect(); return r.top <= p && r.bottom > p; }).pop();
      let bag = null;
      if (hedef?.id) bag = { tur: 'id', deger: hedef.id };
      else if (hedef) {
        const ozellik = ['data-case', 'data-career', 'data-skill', 'data-education'].find(k => hedef.hasAttribute(k));
        bag = ozellik ? { tur: ozellik, deger: hedef.getAttribute(ozellik) } : { tur: 'project', deger: [...alan.querySelectorAll('.project')].indexOf(hedef) };
      }
      const r = (hedef || alan).getBoundingClientRect();
      const azami = document.documentElement.scrollHeight - innerHeight;
      return { surum: 1, zaman: Date.now(), bolum: alan.id || 'footer', bag, oran: sinirla((p - r.top) / r.height), bolumOrani: sinirla((p - a.top) / a.height), sayfaOrani: sinirla(scrollY / Math.max(1, azami)), ust: scrollY <= 2, alt: azami - scrollY <= 2,
        filtre: document.querySelector('[data-filter][aria-pressed="true"]')?.dataset.filter,
        acik: [...document.querySelectorAll('.project details')].flatMap((e, i) => e.open ? [i] : []) };
    };
    capture = konum;
    dilLinkleri.forEach(link => scope.on(link, 'click', e => {
      if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      if (link.hasAttribute('download') || (link.target && link.target !== '_self') || link.relList?.contains('external') || link.closest('[data-native-navigation]')) return;
      const hedef = new URL(link.href, location.href);
      if (hedef.origin !== location.origin || !['/', '/en/'].includes(hedef.pathname)) return;
      const kayit = konum();
      if (!kayit) return;
      kayit.yol = hedef.pathname;
      // Depolama kapalıysa da en azından aynı bölümün bağlantısına gidilir.
      hedef.hash = kayit.bolum === 'footer' ? 'iletisim' : kayit.bolum;
      try { sessionStorage.setItem(anahtar, JSON.stringify(kayit)); } catch {}
      e.preventDefault();
      location.assign(hedef.href);
    }));

    let restoreSerial = 0, restoreStop = () => {};
    scope.defer(() => restoreStop());
    restore = kayit => {
      if (!kayit || !scope.active) return;
      const ticket = ++restoreSerial;
      restoreStop();
      if (typeof kayit.filtre === 'string') [...document.querySelectorAll('[data-filter]')].find(e => e.dataset.filter === kayit.filtre)?.click();
      if (Array.isArray(kayit.acik)) document.querySelectorAll('.project details').forEach((e, i) => { e.open = kayit.acik.includes(i); });
      let iptal = false;
      const durdur = () => { iptal = true; restoreStop(); };
      const stops = ['wheel', 'touchstart', 'pointerdown', 'keydown'].map(tur => scope.on(window, tur, durdur, { once: true, passive: true }));
      restoreStop = () => stops.forEach(stop => stop());
      const uygula = () => {
        if (iptal || !scope.active || ticket !== restoreSerial) return;
        const azami = Math.max(0, document.documentElement.scrollHeight - innerHeight);
        const alan = kayit.bolum === 'footer' ? document.querySelector('.footer') : document.getElementById(kayit.bolum);
        let y = sinirla(kayit.sayfaOrani) * azami;
        if (gorunur(alan)) {
          let hedef = null;
          if (kayit.bag?.tur === 'id') { const e = document.getElementById(kayit.bag.deger); if (alan.contains(e)) hedef = e; }
          else if (kayit.bag?.tur === 'project') hedef = [...alan.querySelectorAll('.project')][kayit.bag.deger];
          else if (['data-case', 'data-career', 'data-skill', 'data-education'].includes(kayit.bag?.tur)) hedef = adaylar(alan).find(e => e.getAttribute(kayit.bag.tur) === kayit.bag.deger);
          if (!gorunur(hedef)) hedef = null;
          const r = (hedef || alan).getBoundingClientRect();
          y = scrollY + r.top + r.height * sinirla(hedef ? kayit.oran : kayit.bolumOrani) - pay();
          // Yeniden gösterilen bölüm giriş animasyonuyla kayarak görünmesin.
          alan.querySelectorAll('.reveal').forEach(e => e.classList.add('visible'));
          alan.classList.add('visible');
        }
        if (kayit.ust) y = 0;
        else if (kayit.alt) y = azami;
        scrollTo({ top: Math.max(0, Math.min(azami, y)), behavior: 'instant' });
      };
      uygula();
      scope.frame(uygula);
      const son = () => scope.frame(() => scope.frame(uygula));
      if (document.readyState === 'complete') son();
      else scope.on(window, 'load', son, { once: true });
    };
    let kayit = null;
    try { kayit = JSON.parse(sessionStorage.getItem(anahtar)); } catch {}
    const gecerli = kayit?.surum === 1 && kayit.yol === location.pathname && Date.now() - kayit.zaman >= 0 && Date.now() - kayit.zaman < 30000;
    if (gecerli) {
      try { sessionStorage.removeItem(anahtar); } catch {}
      restore(kayit);
    } else if (kayit && (kayit.yol === location.pathname || Date.now() - kayit.zaman >= 30000)) {
      try { sessionStorage.removeItem(anahtar); } catch {}
    }
  }
  return {capture, restore};
  };
  runtime.define('ui', init);
  runtime.mount('ui');
})();
