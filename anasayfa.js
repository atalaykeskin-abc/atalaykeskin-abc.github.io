// Türkçe ve İngilizce ana sayfalarda ortak, dil duyarlı arayüz.
(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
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
  menu.addEventListener('click', () => {
    const opened = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(opened));
    menu.textContent = opened ? '✕' : '☰';
    menu.setAttribute('aria-label', opened ? words.close : words.open);
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { close(); menu.focus(); }
  });
  matchMedia('(min-width:1221px)').addEventListener('change', e => { if (e.matches) close(); });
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
      queued = true; requestAnimationFrame(syncBrand);
    };
    const remeasureBrand = () => { measureHeight = true; queueBrand(); };
    addEventListener('scroll', queueBrand, { passive: true });
    addEventListener('resize', remeasureBrand);
    addEventListener('load', remeasureBrand);
    addEventListener('pageshow', remeasureBrand);
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(remeasureBrand);
      observer.observe(hero); observer.observe(bar);
    }
    const logo = brand?.querySelector('img.amblem');
    logo?.addEventListener('load', remeasureBrand);
    logo?.addEventListener('error', remeasureBrand);
    syncBrand();
  }
  const cards = [...document.querySelectorAll('.project')];
  const status = document.getElementById('project-status');
  const updateCount = () => { if (status) status.textContent = words.count(cards.filter(c => !c.hidden).length); };
  updateCount();
  document.querySelectorAll('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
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
    const obs = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    }), { threshold: .08 });
    reveal.forEach(e => obs.observe(e));
  } else reveal.forEach(e => e.classList.add('visible'));
})();
