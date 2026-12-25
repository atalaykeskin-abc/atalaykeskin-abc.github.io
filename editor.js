import { dbAl } from '/yetki.js';
import { bilgiAl } from '/yayin.js';
import { doc, runTransaction } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const BOLUM = { top: 'Ana bölüm', hakkimda: 'Hakkımda', uzmanlik: 'Uzmanlık', projeler: 'Projeler', yolculuk: 'Kariyer', iletisim: 'İletişim', footer: 'Alt bilgi' };
const OGE = '.ek,.grid>article,.tile,.project,.step,.badge,.about-copy>p,.actions>a,#iletisim a.btn';
const $ = id => document.getElementById(id);
const yap = (tag, props = {}, ...alt) => { const e = Object.assign(document.createElement(tag), props); e.append(...alt); return e; };
let veri, kaynak, aktif, tumVeri, kayitHam = null, dil = 'tr';
const kaynaklar = {};
const BOS_RESIM = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22200%22%3E%3Crect width=%22100%25%22 height=%22100%25%22 fill=%22%23999%22/%3E%3C/svg%3E';
// [hedef kap, kap yoksa oluşturulacak sınıf, HTML]
const YENI = {
  'Başlık': ['', '', '<h3 class="ek">Yeni başlık</h3>'],
  'Paragraf': ['.about-copy', '', '<p class="ek">Yeni paragraf</p>'],
  'Kart': ['.grid', 'grid', '<article class="ek tile reveal"><div class="symbol">◆</div><h3>Yeni kart</h3><p>Açıklama</p></article>'],
  'Proje': ['#projectGrid', 'grid', '<article class="ek project reveal" data-category="ndt"><div class="project-art"><b>YP</b></div><div class="project-body"><div class="project-label">Alan</div><h3>Yeni proje</h3><p>Açıklama</p><div class="project-foot">Firma · Şehir</div></div></article>'],
  'Kariyer adımı': ['.steps', 'steps', '<article class="ek step reveal"><b>Yıl</b><h3>Görev</h3><p>Açıklama</p></article>'],
  'Rozet': ['.badges', 'badges', '<span class="ek badge">Yeni rozet</span>'],
  'Buton': ['.actions', 'actions', '<a class="ek btn btn-secondary" href="#iletisim">Yeni buton</a>'],
  'Resim': ['', '', `<img class="ek" src="${BOS_RESIM}" alt="Resim" style="max-width:100%;height:auto">`]
};

function ekleOge(kok, tur) {
  const [secici, sinif, sablon] = YENI[tur];
  const ceviri = { 'Yeni başlık': 'New heading', 'Yeni paragraf': 'New paragraph', 'Yeni kart': 'New card', 'Açıklama': 'Description', 'Yeni proje': 'New project', 'Alan': 'Field', 'Firma · Şehir': 'Company · City', 'Yeni görev': 'New role', 'Görev': 'Role', 'Yıl': 'Year', 'Yeni rozet': 'New badge', 'Yeni buton': 'New button', 'Resim': 'Image' };
  const html = dil === 'en' ? sablon.replace(new RegExp(Object.keys(ceviri).join('|'), 'g'), x => ceviri[x]) : sablon;
  const govdesi = kok.querySelector('.about-copy')?.parentElement || kok.querySelector('.wrap') || kok;
  let kap = secici && kok.querySelector(secici);
  if (!kap && sinif) kap = govdesi.appendChild(yap('div', { className: sinif }));
  (kap || govdesi).insertAdjacentHTML('beforeend', html);
}

const alan = (ad, deger, degis, tip = 'text') => {
  const i = yap(deger.length > 60 ? 'textarea' : 'input');
  if (i.tagName === 'INPUT') i.type = tip;
  i.value = deger;
  i.oninput = () => degis(i.value);
  return yap('label', {}, ad, i);
};
const dugme = (ad, is, cls = 'btn-secondary') => yap('button', { type: 'button', className: 'btn ' + cls, textContent: ad, onclick: is });

function resimYukle(img, ciz) {
  return yap('input', { type: 'file', accept: 'image/*', onchange: async e => {
    const b = await createImageBitmap(e.target.files[0]);
    const o = Math.min(1, 800 / Math.max(b.width, b.height));
    const c = yap('canvas', { width: b.width * o, height: b.height * o });
    c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    img.setAttribute('src', c.toDataURL('image/jpeg', 0.82)); ciz();
  } });
}

function gez(el, hedef, ciz) {
  if (el.matches(OGE)) {
    const kutu = yap('fieldset');
    kutu.append(yap('div', { className: 'form-row' },
      dugme('↑', () => { el.previousElementSibling?.before(el); ciz(); }),
      dugme('Kopyala', () => { el.after(el.cloneNode(true)); ciz(); }),
      dugme('Sil', () => { if (confirm('Bu öğe silinsin mi?')) { el.remove(); ciz(); } }, 'btn-danger')));
    hedef.append(kutu); hedef = kutu;
  }
  if (el.dataset.category !== undefined) hedef.append(alan('Kategori (ai / ndt / automation)', el.dataset.category, x => el.dataset.category = x));
  if (el.tagName === 'A') hedef.append(alan('Bağlantı adresi', el.getAttribute('href') || '', x => el.setAttribute('href', x)));
  if (el.tagName === 'IMG') {
    const s = el.getAttribute('src');
    if (!s.startsWith('data:')) hedef.append(alan('Resim adresi', s, x => el.setAttribute('src', x)));
    hedef.append(yap('label', {}, 'Yeni resim yükle', resimYukle(el, ciz)), alan('Resim açıklaması', el.alt, x => el.alt = x));
  }
  for (const n of [...el.childNodes]) {
    if (n.nodeType === 1) gez(n, hedef, ciz);
    else if (n.nodeType === 3 && n.nodeValue.trim()) hedef.append(alan('Metin', n.nodeValue, x => n.nodeValue = x));
  }
}

const govde = id => kaynak.getElementById(id) || kaynak.querySelector(id);

function bolumCiz(id) {
  const p = $('p-icerik');
  const asil = govde(id);
  if (!asil) { p.textContent = 'Bu bölüm sayfada bulunamadı.'; return; }
  const kopya = asil.cloneNode(false);
  kopya.innerHTML = veri.html[id] ?? asil.innerHTML;
  const ciz = () => {
    veri.html[id] = kopya.innerHTML;
    const f = yap('div');
    for (const c of kopya.children) gez(c, f, ciz);
    f.oninput = () => veri.html[id] = kopya.innerHTML;
    const ekler = yap('div', { className: 'form-row' }, yap('strong', { textContent: 'Yeni eleman:' }),
      ...Object.keys(YENI).map(t => dugme('+ ' + t, () => { ekleOge(kopya, t); ciz(); f.lastElementChild?.scrollIntoView({ block: 'nearest' }); })));
    const menuSil = veri.ek.some(e => e.id === id) ? [dugme('Bu menüyü ve içeriğini sil', () => {
      if (!confirm('Menü ve içeriği silinsin mi?')) return;
      veri.ek = veri.ek.filter(e => e.id !== id); delete veri.html[id]; sekmeSil(id);
    }, 'btn-danger')] : [];
    p.replaceChildren(ekler, f, yap('div', { className: 'form-row' }, ...menuSil, ...(menuSil.length ? [] : [dugme('Bu bölümü varsayılana döndür', () => {
      if (confirm('Bölüm ilk haline dönsün mü?')) { delete veri.html[id]; bolumCiz(id); }
    }, 'btn-danger')])));
  };
  const onceki = veri.html[id];
  ciz();
  if (onceki === undefined) delete veri.html[id];
  else veri.html[id] = onceki; // yalnız görüntüleme / dil değiştirme metni yeniden yazmaz
}

// Amblem ayarı: yükle, gizle veya varsayılana dön
function amblemAlani(ad, anahtar, varsayilan, boyut) {
  const a = veri.ayar, on = yap('img', { alt: ad, style: 'max-width:240px;max-height:120px;align-self:start' });
  const goster = () => { on.src = a[anahtar] || varsayilan; on.hidden = a[anahtar] === ''; };
  goster();
  const sec = yap('input', { type: 'file', accept: 'image/*', onchange: async e => {
    const b = await createImageBitmap(e.target.files[0]);
    const o = Math.min(1, boyut / Math.max(b.width, b.height));
    const c = yap('canvas', { width: b.width * o, height: b.height * o });
    c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    a[anahtar] = c.toDataURL('image/webp', 0.88); goster();
  } });
  return yap('fieldset', {}, yap('label', {}, ad, sec), on, yap('div', { className: 'form-row' },
    dugme('Gizle', () => { a[anahtar] = ''; goster(); }),
    dugme('Varsayılan', () => { delete a[anahtar]; goster(); })));
}

function ayarCiz() {
  const a = veri.ayar;
  if (dil === 'en') {
    const menu = ['#hakkimda', '#uzmanlik', '#projeler', '#yolculuk', '#iletisim'].map(h =>
      alan('İngilizce menü: ' + BOLUM[h.slice(1)], a.menu?.[h] || kaynak.querySelector(`#nav a[href="${h}"]`)?.textContent || '', x => (a.menu ||= {})[h] = x));
    $('p-icerik').replaceChildren(
      yap('p', { textContent: 'İngilizce başlık, açıklama ve menü metinleri. Tema, logo ve görünürlük iki dil için ortaktır; bunları Türkçe sekmesindeki Genel ayarlar bölümünden düzenleyin.' }),
      alan('İngilizce site başlığı', a.baslik || kaynak.title, x => a.baslik = x),
      alan('İngilizce arama motoru açıklaması', a.aciklama || kaynak.querySelector('meta[name=description]').content, x => a.aciklama = x),
      ...menu);
    return;
  }
  const sec = yap('select', { onchange: e => a.mod = e.target.value },
    ...[['auto', 'Otomatik (saate göre)'], ['light', 'Her zaman açık'], ['dark', 'Her zaman koyu']].map(([value, t]) => yap('option', { value, textContent: t })));
  sec.value = a.mod || 'auto';
  const menu = ['#hakkimda', '#uzmanlik', '#projeler', '#yolculuk', '#iletisim'].map(h =>
    alan('Menü: ' + BOLUM[h.slice(1)], a.menu?.[h] || BOLUM[h.slice(1)], x => (a.menu ||= {})[h] = x));
  const goster = Object.keys(BOLUM).slice(1, 6).map(id => yap('label', {}, BOLUM[id] + ' görünsün', yap('input', {
    type: 'checkbox', checked: !(a.gizli || []).includes(id),
    onchange: e => a.gizli = e.target.checked ? (a.gizli || []).filter(x => x !== id) : [...(a.gizli || []), id]
  })));
  $('p-icerik').replaceChildren(
    yap('label', {}, 'Tema', sec),
    alan('Açık tema başlangıç saati', String(a.bas ?? 8), x => a.bas = +x, 'number'),
    alan('Koyu tema başlangıç saati', String(a.son ?? 18), x => a.son = +x, 'number'),
    alan('Site başlığı', a.baslik || kaynak.title, x => a.baslik = x),
    alan('Arama motoru açıklaması', a.aciklama || kaynak.querySelector('meta[name=description]').content, x => a.aciklama = x),
    alan('Üst sol ad', a.marka || 'ATALAY KESKİN', x => a.marka = x),
    alan('Vurgu rengi', a.renk1 || '#ff5baf', x => a.renk1 = x, 'color'),
    amblemAlani('Üst menü amblemi', 'amblem', '/amblem.png', 320),
    amblemAlani('İletişim altındaki büyük görsel', 'gorsel', '/amblem-buyuk.webp', 1200),
    ...menu, ...goster);
}

let sekmeSil, sekmeEkle;

// Yeni menünün bölümü (site.js aynı kimlikle oluşturur)
function bolumOlustur(e) {
  if (kaynak.getElementById(e.id)) return;
  const s = kaynak.createElement('section');
  s.id = e.id; s.className = 'skills section';
  s.innerHTML = '<div class="wrap"><div class="section-head"><div class="eyebrow"></div><h2 class="display"></h2></div></div>';
  s.querySelector('.eyebrow').textContent = s.querySelector('h2').textContent = e.ad;
  kaynak.querySelector('main').append(s);
}

function yeniMenuCiz() {
  let ad = '', adres = '';
  $('p-icerik').replaceChildren(
    alan('Menü adı', '', x => ad = x.trim()),
    alan('Dış bağlantı (boş bırakırsan sitede yeni bölüm açılır)', '', x => adres = x.trim()),
    dugme('+ Menüye ekle', () => {
      if (!ad) return alert('Menü adını yazın.');
      const e = { id: 'ek-' + Date.now(), ad };
      if (adres) e.href = adres;
      veri.ek.push(e);
      if (!e.href) bolumOlustur(e);
      sekmeEkle(e).click();
    }, 'btn-primary'));
}

function baglantiCiz(e) {
  $('p-icerik').replaceChildren(
    alan('Menü adı', e.ad, x => e.ad = x),
    alan('Bağlantı adresi', e.href, x => e.href = x),
    dugme('Bu menüyü sil', () => { veri.ek = veri.ek.filter(x => x !== e); sekmeSil(e.id); }, 'btn-danger'));
}

async function kaydet() {
  const m = $('m-site');
  try {
    const json = JSON.stringify(tumVeri);
    if (new Blob([json]).size > 900000) throw new Error('İçerik çok büyük; yüklenen resimleri azaltın.');
    m.className = 'msg'; m.textContent = 'Kaydediliyor…';
    const ref = doc(dbAl(), 'yayin', 'site');
    await runTransaction(dbAl(), async tx => {
      const current = await tx.get(ref);
      const actual = current.exists() ? (current.data().json ?? null) : null;
      if (actual !== kayitHam) throw new Error('Panel kaydı başka bir sekmede değişmiş. Yeni değişikliklerin üzerine yazılmadı; metninizi kopyalayıp sayfayı yenileyin.');
      current.exists() ? tx.update(ref, { json }) : tx.set(ref, { json });
    });
    kayitHam = json;
    m.textContent = 'Türkçe ve İngilizce içerikler birlikte yayınlandı.';
  } catch (e) { m.className = 'msg err'; m.textContent = e.code || e.message; }
}

export async function editorBaslat() {
  if (aktif) return;
  aktif = true;
  const kok = $('site-yonetimi');
  const basliklar = [...kok.querySelectorAll(':scope>h2')];
  const paneller = basliklar.map((h, i) => {
    const d = yap('div', { hidden: true });
    let n = h.nextElementSibling;
    h.before(d); d.append(h);
    while (n && n !== basliklar[i + 1] && n.id !== 'cikisBtn2' && n.tagName !== 'BR') { const s = n.nextElementSibling; d.append(n); n = s; }
    return d;
  });
  const icerik = yap('div', { id: 'p-icerik' });
  const alt = yap('div', {},
    yap('div', { className: 'form-row' }, dugme('Her iki dili kaydet ve yayınla', kaydet, 'btn-primary'), yap('a', { className: 'btn btn-secondary', href: '/', target: '_blank', textContent: 'Siteyi aç ↗' })),
    yap('div', { id: 'm-site', className: 'msg' }));
  const tabs = yap('nav', { className: 'tabs' });
  const sec = (b, is, site) => {
    [...tabs.children].forEach(x => x.classList.toggle('on', x === b));
    paneller.forEach(p => p.hidden = true);
    icerik.hidden = alt.hidden = !site;
    is();
  };
  const ekle = (ad, is, site) => { const b = yap('button', { type: 'button', className: 'tab', textContent: ad, onclick: () => sec(b, is, site) }); tabs.append(b); return b; };
  const kutu = yap('div', { className: 'kutu' }, icerik, alt);
  paneller[0].before(tabs, kutu);
  kutu.append(...paneller);
  try {
    const [html, english, kayit] = await Promise.all([
      fetch('/index.html', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('Türkçe kaynak okunamadı.'); return r.text(); }),
      fetch('/en/index.html', { cache: 'no-store' }).then(r => r.ok ? r.text() : null).catch(() => null),
      bilgiAl('site')
    ]);
    kaynaklar.tr = new DOMParser().parseFromString(html, 'text/html');
    if (english) kaynaklar.en = new DOMParser().parseFromString(english, 'text/html');
    kayitHam = kayit?.json ?? null;
    tumVeri = { html: {}, ayar: {}, ek: [], ...JSON.parse(kayitHam || '{}') };
    const dilSec = yap('select', { id: 'editor-language' },
      yap('option', { value: 'tr', textContent: 'Türkçe — TR' }),
      yap('option', { value: 'en', textContent: english ? 'English — EN' : 'English — önce /en/ dosyasını yükleyin', disabled: !english }));
    const languageBar = yap('div', { className: 'form-row' }, yap('label', {}, 'Düzenleme dili', dilSec),
      yap('span', { textContent: 'Diller arası geçiş taslakları korur. CV/katalog dosyaları ortaktır.', style: 'font-size:12px' }));
    dilSec.setAttribute('aria-label', 'Düzenleme dili');
    tabs.before(languageBar);
    const renderLanguage = () => {
      dil = dilSec.value;
      if (dil === 'en') {
        tumVeri.diller ||= {};
        tumVeri.diller.en ||= { html: {}, ayar: {}, ek: [] };
        veri = tumVeri.diller.en;
      } else veri = tumVeri;
      veri.html ||= {}; veri.ayar ||= {}; veri.ek ||= [];
      kaynak = kaynaklar[dil];
      tabs.replaceChildren();
      let arti;
      sekmeEkle = e => {
        const b = ekle(e.ad, () => e.href ? baglantiCiz(e) : bolumCiz(e.id), true);
        b.dataset.id = e.id; if (arti) arti.before(b);
        return b;
      };
      sekmeSil = id => { tabs.querySelector(`[data-id="${id}"]`)?.remove(); tabs.firstElementChild.click(); };
      for (const [id, ad] of Object.entries(BOLUM)) ekle(ad, () => bolumCiz(id), true);
      veri.ek.forEach(e => { if (!e.href) bolumOlustur(e); sekmeEkle(e); });
      arti = ekle('+ Yeni menü', yeniMenuCiz, true);
      ekle('Genel ayarlar', ayarCiz, true);
      basliklar.forEach((h, i) => ekle(h.textContent, () => paneller[i].hidden = false, false));
      tabs.firstElementChild.click();
    };
    dilSec.onchange = renderLanguage;
    renderLanguage();
  } catch (e) { icerik.textContent = 'İçerik okunamadı: ' + (e.code || e.message); }
}
