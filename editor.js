import { dbAl } from '/yetki.js';
import { bilgiAl } from '/yayin.js';
import { doc, setDoc } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const BOLUM = { top: 'Ana bölüm', hakkimda: 'Hakkımda', uzmanlik: 'Uzmanlık', projeler: 'Projeler', yolculuk: 'Kariyer', iletisim: 'İletişim', footer: 'Alt bilgi' };
const OGE = '.tile,.project,.step,.badge,.about-copy>p,.actions>a,#iletisim a.btn';
const $ = id => document.getElementById(id);
const yap = (tag, props = {}, ...alt) => { const e = Object.assign(document.createElement(tag), props); e.append(...alt); return e; };
let veri, kaynak, aktif;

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
    p.replaceChildren(f, yap('div', { className: 'form-row' }, dugme('Bu bölümü varsayılana döndür', () => {
      if (confirm('Bölüm ilk haline dönsün mü?')) { delete veri.html[id]; bolumCiz(id); }
    }, 'btn-danger')));
  };
  const onceki = veri.html[id];
  ciz();
  if (onceki === undefined) delete veri.html[id]; // dokunulmadıysa kaydetme
}

function ayarCiz() {
  const a = veri.ayar;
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
    ...menu, ...goster);
}

async function kaydet() {
  const m = $('m-site');
  try {
    const json = JSON.stringify(veri);
    if (new Blob([json]).size > 900000) throw new Error('İçerik çok büyük; yüklenen resimleri azaltın.');
    m.className = 'msg'; m.textContent = 'Kaydediliyor…';
    await setDoc(doc(dbAl(), 'yayin', 'site'), { json });
    m.textContent = 'Yayınlandı.';
  } catch (e) { m.className = 'msg err'; m.textContent = e.code || e.message; }
}

export async function editorBaslat() {
  if (aktif) return;
  aktif = true;
  const kok = $('icerik');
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
    yap('div', { className: 'form-row' }, dugme('Kaydet ve yayınla', kaydet, 'btn-primary'), yap('a', { className: 'btn btn-secondary', href: '/', target: '_blank', textContent: 'Siteyi aç ↗' })),
    yap('div', { id: 'm-site', className: 'msg' }));
  const tabs = yap('nav', { className: 'tabs' });
  const sec = (b, is, site) => {
    [...tabs.children].forEach(x => x.className = 'btn ' + (x === b ? 'btn-primary' : 'btn-secondary'));
    paneller.forEach(p => p.hidden = true);
    icerik.hidden = alt.hidden = !site;
    is();
  };
  const ekle = (ad, is, site) => { const b = dugme(ad, () => sec(b, is, site)); tabs.append(b); return b; };
  paneller[0].before(tabs, icerik, alt);
  try {
    const [html, kayit] = await Promise.all([fetch('/index.html', { cache: 'no-store' }).then(r => r.text()), bilgiAl('site')]);
    kaynak = new DOMParser().parseFromString(html, 'text/html');
    veri = { html: {}, ayar: {}, ...JSON.parse(kayit?.json || '{}') };
    for (const [id, ad] of Object.entries(BOLUM)) ekle(ad, () => bolumCiz(id), true);
    ekle('Genel ayarlar', ayarCiz, true);
  } catch (e) { icerik.textContent = 'İçerik okunamadı: ' + (e.code || e.message); }
  basliklar.forEach((h, i) => ekle(h.textContent, () => paneller[i].hidden = false, false));
  tabs.firstElementChild.click();
}
