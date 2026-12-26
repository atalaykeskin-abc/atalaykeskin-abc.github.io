// H03: progressive navigation ONLY between the two public HTML entry points.
(() => {
  'use strict';
  const VERSION = '20261226-h03', KEY = 'portfolioNavigation';
  const route = (href, base) => {
    try {
      const u = new URL(href, base), origin = new URL(base).origin;
      return u.origin === origin && ['http:', 'https:'].includes(u.protocol) && !u.username && !u.password && ['/', '/en/'].includes(u.pathname) ? u : null;
    } catch { return null; }
  };
  const eligible = (a, e, current) => {
    if (!a || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return null;
    if (a.hasAttribute('download') || (a.target && a.target !== '_self') || a.relList?.contains('external') || a.closest('[data-native-navigation]')) return null;
    const u = route(a.href, current), here = new URL(current);
    return u && (u.pathname !== here.pathname || u.search !== here.search) ? u : null;
  };
  const plain = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const entry = (state, href) => {
    const value = plain(state)[KEY];
    return value?.version === VERSION && value.url === href && value.position?.surum === 1 ? value.position : null;
  };
  const assets = doc => [...doc.querySelectorAll('script[src],link[rel="stylesheet"]')].map(n => [n.tagName, n.getAttribute('src') || n.getAttribute('href'), n.getAttribute('type') || '', n.hasAttribute('defer')]).sort().map(x => x.join('|')).join('\n');
  const headSelector = 'meta[name="description"],meta[property^="og:"],meta[name^="twitter:"],link[rel="canonical"],link[rel="alternate"][hreflang]';
  const validate = (doc, current, target, signature = assets(current)) => {
    if (doc.documentElement.dataset.navigationVersion !== VERSION || doc.documentElement.lang !== (target.pathname === '/en/' ? 'en' : 'tr')) throw Error('Incompatible page');
    if (assets(doc) !== signature || doc.querySelector('base,meta[http-equiv="refresh" i]')) throw Error('Incompatible assets');
    for (const id of ['site-header','nav','menu','ana-icerik','top','hakkimda','uzmanlik','projeler','yolculuk','iletisim','contact-access','account','auth-message']) {
      if (doc.querySelectorAll('#'+id).length !== 1) throw Error('Incomplete page');
    }
    if (doc.querySelectorAll('h1').length !== 1 || !doc.title || doc.head.querySelectorAll(headSelector).length !== current.head.querySelectorAll(headSelector).length) throw Error('Incomplete metadata');
    const canonical = doc.querySelector('link[rel="canonical"]'), previous = current.querySelector('link[rel="canonical"]');
    if (!canonical || new URL(canonical.href).origin !== new URL(previous.href).origin || new URL(canonical.href).pathname !== target.pathname) throw Error('Invalid canonical');
    // Incoming HTML is data, never an executable script bundle.
    doc.body.querySelectorAll('script,iframe,object,embed').forEach(n => n.remove());
    doc.querySelectorAll('*').forEach(n => [...n.attributes].forEach(a => {
      if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) n.removeAttribute(a.name);
    }));
    return doc;
  };

  // BOOT: everything above is deterministic policy/validation, no network or auth.
  if (window.PortfolioNavigation) return;
  let enabled = false, serial = 0, pending = null, saveFrame = 0;
  let rendered = location.href, previousRestoration = 'auto', signature = '';
  const stops = [], runtime = window.PortfolioRuntime;
  const listen = (target, type, fn, options) => {
    target.addEventListener(type, fn, options);
    stops.push(() => target.removeEventListener(type, fn, options));
  };
  const live = () => {
    let node = document.getElementById('portfolio-navigation-status');
    if (!node) {
      node = document.createElement('div'); node.id = 'portfolio-navigation-status'; node.className = 'navigation-status';
      node.setAttribute('role','status'); node.setAttribute('aria-live','polite'); node.setAttribute('aria-atomic','true'); document.body.append(node);
    }
    return node;
  };
  const busy = value => {
    if (value) document.documentElement.dataset.navigationPending = 'true'; else delete document.documentElement.dataset.navigationPending;
    const main = document.getElementById('ana-icerik');
    if (value) main?.setAttribute('aria-busy','true'); else main?.removeAttribute('aria-busy');
  };
  const remember = position => {
    if (!enabled || location.href !== rendered) return;
    const p = position || runtime.get('ui')?.capture();
    if (p) history.replaceState({...plain(history.state), [KEY]: {version: VERSION, url: location.href, position:p}}, '', location.href);
  };
  const schedule = () => {
    if (!enabled || pending || saveFrame) return;
    saveFrame = requestAnimationFrame(() => { saveFrame = 0; try { remember(); } catch { disable(); } });
  };
  function disable() {
    enabled = false; serial++; pending?.abort(); pending = null;
    cancelAnimationFrame(saveFrame); saveFrame = 0;
    stops.splice(0).reverse().forEach(stop => stop());
    history.scrollRestoration = previousRestoration; busy(false);
    const node = document.getElementById('portfolio-navigation-status'); if (node) node.textContent = '';
  }
  const fallback = (target, pop) => {
    disable();
    pop ? location.replace(target.href) : location.assign(target.href);
  };
  const frames = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const imagesReady = signal => new Promise(resolve => {
    const cleanups = []; let remaining = 0, done = false;
    const finish = () => { if (done) return; done = true; cleanups.forEach(fn => fn()); resolve(); };
    const timer = setTimeout(finish, 400); cleanups.push(() => clearTimeout(timer));
    signal.addEventListener('abort', finish, {once:true}); cleanups.push(() => signal.removeEventListener('abort', finish));
    for (const img of document.images) {
      if (img.complete || img.loading === 'lazy') continue;
      remaining++;
      const one = () => { if (--remaining === 0) finish(); };
      img.addEventListener('load', one, {once:true}); img.addEventListener('error', one, {once:true});
      cleanups.push(() => { img.removeEventListener('load',one); img.removeEventListener('error',one); });
    }
    if (!remaining || signal.aborted) finish();
  });
  const anchorPosition = (hash, source) => ({...source, surum:1, bolum: decodeURIComponent(hash.slice(1)), bag:null, oran:0, bolumOrani:0, sayfaOrani:0, ust:false, alt:false});
  async function navigate(target, {pop = false, position = null, language = false} = {}) {
    const ticket = ++serial;
    pending?.abort();
    const controller = new AbortController(); pending = controller;
    let committed = false, interrupted = false;
    const inputStops = [];
    const source = runtime.get('ui')?.capture();
    try {
      if (!pop) remember(source);
      if (language && !target.hash && source) target.hash = source.bolum === 'footer' ? 'iletisim' : source.bolum;
      const restore = position || (!language && target.hash ? anchorPosition(target.hash, source) : source);
      busy(true); live().textContent = document.documentElement.lang === 'en' ? 'Loading page…' : 'Sayfa yükleniyor…';
      const timer = setTimeout(() => controller.abort(), 6000);
      let response, text;
      try {
        response = await fetch(target.href, {signal:controller.signal, credentials:'same-origin', cache:'no-cache', headers:{Accept:'text/html'}});
        if (!response.ok || response.redirected || !/text\/html/i.test(response.headers.get('Content-Type') || '') || !route(response.url,location.href) || new URL(response.url).pathname !== target.pathname || new URL(response.url).search !== target.search) throw Error('Invalid response');
        text = await response.text();
      } finally { clearTimeout(timer); }
      if (!enabled || ticket !== serial) return;
      const incoming = validate(new DOMParser().parseFromString(text,'text/html'), document, target, signature);
      if (!enabled || ticket !== serial) return;
      runtime.unmountPage();
      document.documentElement.lang = incoming.documentElement.lang;
      document.title = incoming.title;
      document.head.querySelectorAll(headSelector).forEach(n => n.remove());
      incoming.head.querySelectorAll(headSelector).forEach(n => document.head.append(document.importNode(n,true)));
      // H05: importing detached lazy images starts eager requests in Chromium.
      // Adopt the validated body instead; preserve its deferred image state.
      document.body.replaceWith(document.adoptNode(incoming.body)); committed = true;
      runtime.mountPage(); busy(true); live();
      for (const type of ['wheel','touchstart','pointerdown','keydown']) {
        const stop = () => { interrupted = true; };
        window.addEventListener(type,stop,{once:true,passive:true});
        inputStops.push(() => window.removeEventListener(type,stop));
      }
      if (!pop) history.pushState({...plain(history.state), [KEY]: {version:VERSION,url:target.href,position:restore}},'',target.href);
      rendered = target.href;
      runtime.get('ui')?.restore(restore);
      await imagesReady(controller.signal);
      if (!enabled || ticket !== serial) return;
      if (!interrupted) runtime.get('ui')?.restore(restore);
      await frames();
      if (!enabled || ticket !== serial) return;
      const section = restore?.bolum === 'footer' ? document.querySelector('.footer') : document.getElementById(restore?.bolum);
      const focus = section?.querySelector('h1,h2') || document.getElementById('ana-icerik');
      if (!interrupted) { focus?.setAttribute('tabindex','-1'); focus?.focus({preventScroll:true}); }
      live().textContent = document.documentElement.lang === 'en' ? 'English page loaded.' : 'Türkçe sayfa yüklendi.';
      remember();
    } catch {
      if (enabled && ticket === serial) fallback(target, pop || committed);
    } finally {
      inputStops.forEach(stop => stop());
      if (ticket === serial) { pending = null; busy(false); }
    }
  }
  function boot() {
    if (!runtime || runtime.version !== 'h02' || !window.fetch || !window.AbortController || !window.DOMParser || !route(location.href,location.href) || document.documentElement.dataset.navigationVersion !== VERSION || runtime.inspect().length !== 4) return;
    try {
      previousRestoration = history.scrollRestoration;
      signature = assets(document);
      const saved = entry(history.state,location.href);
      enabled = true; remember(); history.scrollRestoration = 'manual'; live();
      if (saved) { runtime.get('ui')?.restore(saved); frames().then(() => { if (enabled) remember(); }); }
      listen(document,'click',event => {
        const a = event.target.closest?.('a[href]');
        const target = eligible(a,event,location.href);
        if (!target) {
          if (pending && a && !event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && !a.hasAttribute('download') && (!a.target || a.target === '_self')) {
            serial++; pending.abort(); pending = null; busy(false); live().textContent = '';
          }
          if (a && !event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) { try { remember(); } catch { disable(); } }
          schedule(); return;
        }
        event.preventDefault();
        void navigate(target,{language:a.classList.contains('language-link')});
      },true);
      listen(window,'popstate',event => {
        const target = route(location.href,rendered);
        if (!target) { disable(); return; }
        const here = new URL(rendered);
        if (target.pathname === here.pathname && target.search === here.search) {
          serial++; pending?.abort(); pending = null; busy(false); live().textContent = '';
          const position = entry(event.state,target.href);
          if (position) runtime.get('ui')?.restore(position);
          rendered = target.href; return;
        }
        void navigate(target,{pop:true,position:entry(event.state,target.href)});
      });
      listen(window,'hashchange',() => { const here = new URL(rendered); if (location.pathname === here.pathname && location.search === here.search) { rendered = location.href; schedule(); } });
      listen(window,'scroll',schedule,{passive:true});
      listen(document,'toggle',schedule,true);
      listen(window,'pagehide',() => { try { remember(); } catch {} serial++; pending?.abort(); pending = null; history.scrollRestoration = previousRestoration; });
      listen(window,'pageshow',event => { if (enabled) { history.scrollRestoration = 'manual'; if (event.persisted) runtime.get('ui')?.restore(entry(history.state,location.href)); } });
    } catch { disable(); }
  }
  window.PortfolioNavigation = Object.freeze({get enabled() { return enabled; }, disable});
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',boot,{once:true});
  else if (document.readyState === 'interactive') document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();
