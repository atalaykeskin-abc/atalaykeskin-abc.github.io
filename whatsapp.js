// Sabit WhatsApp erişimi. İsim/telefon okunmaz veya saklanmaz; yalnız ziyaretçinin yazdıkları kullanılır.
(() => {
  const phone = '905315680220';
  const copy = {
    tr: {
      launch: 'WhatsApp ile yazın', title: 'Atalay Keskin’e ulaşın', close: 'Kapat',
      intro: 'Mesajınızı hazırlayın; WhatsApp’ta kontrol edip siz gönderin.',
      name: 'Ad soyad (isteğe bağlı)', tel: 'Telefon (isteğe bağlı)', message: 'Mesajınız',
      initial: 'Merhaba Atalay Bey, web sitenizi inceledim. Mesleki deneyiminiz ve olası iş birliği hakkında bilgi almak istiyorum. Uygun olduğunuzda görüşebilir miyiz?',
      nameLine: 'Ad soyad', telLine: 'Telefon', send: 'WhatsApp’ta devam et',
      privacy: 'Adınız ve telefonunuz otomatik okunamaz. Eklediğiniz bilgiler siteye kaydedilmez; yalnız WhatsApp’ta açılacak mesaja eklenir.',
      preview: 'Hazırlanan mesaj', telError: 'Lütfen ülke koduyla birlikte 7–15 haneli bir telefon numarası girin veya alanı boş bırakın.'
    },
    en: {
      launch: 'Chat on WhatsApp', title: 'Contact Atalay Keskin', close: 'Close',
      intro: 'Prepare your message, then review and send it yourself in WhatsApp.',
      name: 'Full name (optional)', tel: 'Phone (optional)', message: 'Your message',
      initial: 'Hello Atalay, I have visited your website and would like to learn more about your professional experience and potential collaboration. Could we arrange a conversation at a convenient time?',
      nameLine: 'Full name', telLine: 'Phone', send: 'Continue to WhatsApp',
      privacy: 'Your name and phone cannot be read automatically. These details are not saved by this website; they are only added to the message opened in WhatsApp.',
      preview: 'Prepared message', telError: 'Please enter a phone number with 7–15 digits including the country code, or leave this field empty.'
    }
  };
  const clean = (value, max) => String(value || '').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, max);
  const compose = (lang, name, tel, message) => {
    const t = copy[lang] || copy.tr;
    const body = String(message || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim().slice(0, 1200) || t.initial;
    const lines = [body], n = clean(name, 100), p = clean(tel, 40);
    if (n || p) lines.push('');
    if (n) lines.push(`${t.nameLine}: ${n}`);
    if (p) lines.push(`${t.telLine}: ${p}`);
    return lines.join('\n');
  };
  const link = (message) => `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  const isContactLink = (href) => {
    try {
      const u = new URL(href);
      if (u.protocol !== 'https:') return false;
      if (u.hostname === 'wa.me') return u.pathname.replace(/^\/+|\/+$/g, '') === phone;
      return ['api.whatsapp.com', 'web.whatsapp.com'].includes(u.hostname) && u.pathname === '/send' && (u.searchParams.get('phone') || '').replace(/\D/g, '') === phone;
    } catch { return false; }
  };

  // Arayüz: ana içerik/panel kayıtlarından bağımsız; tekrar çalıştırmak düğmeyi çoğaltmaz.
  const init = scope => {
    if (document.getElementById('whatsapp-widget')) return;
    const lang = scope.context.language, t = copy[lang];
    const root = document.createElement('div');
    root.id = 'whatsapp-widget';
    // Yalnız sabit yerelleştirme metinleri HTML'e alınır; ziyaretçi girdileri asla innerHTML'e yazılmaz.
    root.innerHTML = `<a class="wa-launch" id="whatsapp-toggle" target="_blank" rel="noopener noreferrer" aria-label="${t.launch}">
      <span class="wa-label">${t.launch}</span><span class="wa-icon"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.5 11.6a8.5 8.5 0 0 1-12.7 7.4l-4.6 1.3 1.3-4.5a8.5 8.5 0 1 1 16-4.2Z"/><path class="wa-handset" d="M8.1 7.1c.3-.2.6-.2.8.2l1 2c.1.3 0 .5-.3.8l-.7.7c.8 1.6 2 2.8 3.7 3.5l.7-.9c.2-.3.5-.3.8-.2l2 1c.3.2.4.4.3.8-.3 1.2-1.2 1.8-2.4 1.6-3.6-.6-6.9-3.7-7.5-7.2-.2-1 .3-1.9 1.6-2.3Z"/></svg></span>
    </a><dialog class="wa-dialog" id="whatsapp-dialog" aria-labelledby="wa-title" aria-describedby="wa-intro">
      <div class="wa-head"><h2 id="wa-title">${t.title}</h2><button type="button" class="wa-close" aria-label="${t.close}">×</button></div>
      <p id="wa-intro">${t.intro}</p>
      <form class="wa-form">
        <label for="wa-name">${t.name}</label><input id="wa-name" name="name" type="text" autocomplete="name" maxlength="100">
        <label for="wa-phone">${t.tel}</label><input id="wa-phone" name="tel" type="tel" inputmode="tel" autocomplete="tel" maxlength="40" placeholder="+90 …">
        <label for="wa-message">${t.message}</label><textarea id="wa-message" name="message" rows="6" maxlength="1200"></textarea>
        <details class="wa-preview"><summary>${t.preview}</summary><p id="wa-preview-text"></p></details>
        <p class="wa-privacy">${t.privacy}</p>
        <a class="wa-send" target="_blank" rel="noopener noreferrer">${t.send} ↗</a>
      </form>
    </dialog>`;
    document.body.append(root);
    document.documentElement.classList.add('whatsapp-ready');
    const launch = root.querySelector('.wa-launch'), dialog = root.querySelector('dialog');
    const form = root.querySelector('form'), name = root.querySelector('#wa-name'), tel = root.querySelector('#wa-phone');
    const message = root.querySelector('#wa-message'), send = root.querySelector('.wa-send'), preview = root.querySelector('#wa-preview-text');
    scope.defer(() => {
      if (dialog.open) dialog.close();
      form.reset(); name.value = ''; tel.value = ''; message.value = ''; preview.textContent = '';
      root.remove(); document.documentElement.classList.remove('whatsapp-ready');
    });
    message.value = t.initial;
    launch.href = link(t.initial); // showModal yoksa doğrudan WhatsApp bağlantısı çalışır.
    const update = () => {
      const digits = tel.value.replace(/\D/g, '');
      tel.setCustomValidity(tel.value.trim() && (digits.length < 7 || digits.length > 15 || /[^\d\s+().\-]/.test(tel.value)) ? t.telError : '');
      const text = compose(lang, name.value, tel.value, message.value);
      preview.textContent = text;
      send.href = link(text);
    };
    scope.on(form, 'input', update);
    scope.on(form, 'change', update);
    scope.on(send, 'click', e => {
      update(); // Tarayıcı otomatik doldurmayı olay üretmeden yaptıysa da son değerleri al.
      if (!form.reportValidity()) e.preventDefault();
    });
    scope.on(form, 'submit', e => { e.preventDefault(); send.click(); });
    if (typeof dialog.showModal === 'function') {
      launch.setAttribute('aria-haspopup', 'dialog');
      launch.setAttribute('aria-controls', dialog.id);
      launch.setAttribute('aria-expanded', 'false');
      let opener = launch;
      const openChat = (e, trigger) => {
        if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button > 0) return;
        e.preventDefault();
        opener = trigger;
        update();
        if (!dialog.open) dialog.showModal();
        launch.setAttribute('aria-expanded', 'true');
      };
      scope.on(launch, 'click', e => openChat(e, launch));
      // Eski panel İletişim HTML'si de aynı kutuyu açar; başka numaralar/bağlantılar korunur.
      document.querySelectorAll('#iletisim a[href]').forEach(a => {
        if (!isContactLink(a.href)) return;
        const popup = a.getAttribute('aria-haspopup'), controls = a.getAttribute('aria-controls');
        a.setAttribute('aria-haspopup', 'dialog');
        a.setAttribute('aria-controls', dialog.id);
        scope.defer(() => {
          popup === null ? a.removeAttribute('aria-haspopup') : a.setAttribute('aria-haspopup', popup);
          controls === null ? a.removeAttribute('aria-controls') : a.setAttribute('aria-controls', controls);
        });
      });
      scope.on(document, 'click', e => {
        const a = e.target.closest?.('#iletisim a[href]');
        if (a && isContactLink(a.href)) openChat(e, a);
      });
      scope.on(root.querySelector('.wa-close'), 'click', () => dialog.close());
      scope.on(dialog, 'click', e => {
        const r = dialog.getBoundingClientRect();
        if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dialog.close();
      });
      scope.on(dialog, 'close', () => {
        launch.setAttribute('aria-expanded', 'false');
        form.reset();
        message.value = t.initial;
        root.querySelector('.wa-preview').open = false;
        update();
        (opener.isConnected ? opener : launch).focus({preventScroll: true});
      });
    }
    update();
  };
  const runtime = window.PortfolioRuntime;
  if (!runtime) return;
  runtime.define('whatsapp', init);
  const start = () => runtime.mount('whatsapp');
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once: true});
  else start();
})();
