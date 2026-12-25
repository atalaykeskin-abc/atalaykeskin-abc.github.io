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
