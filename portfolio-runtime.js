// H02: component/view lifetimes only. This file does NOT intercept navigation.
(() => {
  'use strict';
  if (window.PortfolioRuntime) return;
  const definitions = new Map(), mounted = new Map(), services = new Map();
  const order = ['site', 'ui', 'whatsapp', 'auth'];
  let serial = 0;
  function makeScope(name) {
    let active = true;
    const jobs = new Set(), counts = {listeners: 0, timers: 0, frames: 0, observers: 0, cleanup: 0};
    const own = (fn, kind = 'cleanup') => {
      if (!active) { fn(); return () => {}; }
      counts[kind]++;
      let pending = true;
      const release = () => {
        if (!pending) return;
        pending = false; jobs.delete(release); counts[kind]--; fn();
      };
      jobs.add(release); return release;
    };
    return {
      name, id: ++serial,
      context: Object.freeze({language: document.documentElement.lang === 'en' ? 'en' : 'tr'}),
      get active() { return active; },
      defer: own,
      on(target, type, fn, options) {
        if (!target?.addEventListener || !active) return () => {};
        let release;
        const listener = event => {
          if (options?.once) release?.();
          if (active) return fn.call(target, event);
        };
        target.addEventListener(type, listener, options);
        release = own(() => target.removeEventListener(type, listener, options), 'listeners');
        return release;
      },
      every(fn, delay) {
        if (!active) return () => {};
        const id = setInterval(() => { if (active) fn(); }, delay);
        return own(() => clearInterval(id), 'timers');
      },
      frame(fn) {
        if (!active) return;
        let release;
        const id = requestAnimationFrame(time => {
          release?.();
          if (active) fn(time);
        });
        release = own(() => cancelAnimationFrame(id), 'frames');
        return id;
      },
      observe(observer) { own(() => observer.disconnect(), 'observers'); return observer; },
      inspect() { return {...counts}; },
      dispose() {
        if (!active) return;
        active = false;
        const failures = [];
        for (const release of [...jobs].reverse()) { try { release(); } catch (e) { failures.push(e); } }
        if (failures.length) console.warn('Portfolio cleanup:', name, failures);
      }
    };
  }
  const runtime = {
    version: 'h02',
    define(name, factory) {
      if (!order.includes(name) || typeof factory !== 'function') throw Error('Invalid portfolio component');
      if (definitions.has(name)) return false;
      definitions.set(name, factory); return true;
    },
    mount(name) {
      if (mounted.has(name)) return mounted.get(name).value;
      if (!definitions.has(name)) return null;
      const scope = makeScope(name), record = {scope, value: null};
      mounted.set(name, record);
      try { record.value = definitions.get(name)(scope) || {}; }
      catch (error) { mounted.delete(name); scope.dispose(); throw error; }
      return record.value;
    },
    get(name) { return mounted.get(name)?.value || null; },
    unmount(name) {
      const record = mounted.get(name);
      if (!record) return;
      mounted.delete(name); record.scope.dispose();
    },
    mountPage() {
      for (const name of order) {
        const value = runtime.mount(name);
        if (name === 'site') value?.apply?.();
      }
    },
    unmountPage() { for (const name of [...order].reverse()) runtime.unmount(name); },
    remountPage() { runtime.unmountPage(); runtime.mountPage(); },
    service(name, create) {
      if (!services.has(name)) services.set(name, create());
      return services.get(name);
    },
    // Resource counts only. Never records names, phone numbers, message text or account details.
    inspect() { return [...mounted].map(([name, {scope}]) => ({name, id: scope.id, language: scope.context.language, resources: scope.inspect()})); }
  };
  window.PortfolioRuntime = Object.freeze(runtime);
})();
