// "Sitelerim" ekranı: veriler Cloudflare D1'de, erişim Worker üzerinden
import { dbAl } from '/yetki.js';
import { doc, getDoc, setDoc } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const yap = (tag, props = {}, ...alt) => { const e = Object.assign(document.createElement(tag), props); e.append(...alt); return e; };
const dugme = (ad, onclick, cls = 'btn-secondary') => yap('button', { type: 'button', className: 'btn ' + cls, textContent: ad, onclick });
let basladi,temizlik=()=>{};
export function sitelerTemizle(){temizlik();basladi=false;}

export async function sitelerBaslat(auth,gecerli=()=>false) {
  if (!gecerli()||basladi) return;
  basladi = true;
  const kok = document.getElementById('sitelerim');
  const ayar = doc(dbAl(), 'yayin', 'siteler_api');
  let api = '', sayfa = 1, duzenlenen = null, sira = 0, bekle, secili = null, active=true;
  const current=()=>active&&gecerli();
  temizlik=()=>{active=false;sira++;clearTimeout(bekle);kok.replaceChildren();};

  const mesaj = yap('div', { className: 'msg' });
  const hata = e => { if(!current())return;mesaj.className = 'msg err'; mesaj.textContent = e.message || e.code; };
  const istek = async (yol, secenek = {}) => {
    if(!current())throw new Error('Oturum değişti.');
    if (!api) throw new Error('Önce Worker adresini kaydedin.');
    const user=auth.currentUser,token=await user.getIdToken();
    if(!current()||auth.currentUser!==user)throw new Error('Oturum değişti.');
    const r = await fetch(api + yol, { ...secenek, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' } });
    const v = await r.json().catch(() => ({}));
    if(!current())throw new Error('Oturum değişti.');
    if (!r.ok) throw new Error(v.hata || 'Hata ' + r.status);
    return v;
  };

  const [ad, url, kategori, notu] = ['Site adı', 'https://…', 'Kategori', 'Not'].map(placeholder => yap('input', { placeholder, autocomplete: 'off' }));
  const temizle = () => { duzenlenen = null; [ad, url, kategori, notu].forEach(i => i.value = ''); kaydetBtn.textContent = 'Ekle'; };
  const kaydetBtn = dugme('Ekle', async () => {
    try {
      let adres = url.value.trim();
      if (adres && !/^https?:\/\//i.test(adres)) adres = 'https://' + adres;
      await istek('/', { method: 'POST', body: JSON.stringify({ id: duzenlenen, ad: ad.value, url: adres, kategori: kategori.value, notu: notu.value }) });
      temizle(); await listele();
    } catch (e) { hata(e); }
  }, 'btn-primary');

  const ara = yap('input', { type: 'search', placeholder: 'Ara: ad, adres, kategori, not', oninput: () => {
    clearTimeout(bekle);
    bekle = setTimeout(() => { sayfa = 1; listele(); }, 300);
  } });
  const govde = yap('tbody');
  const balonlar = yap('div', { className: 'balonlar' });
  const balonCiz = liste => {
    const balon = (ad, deger) => yap('button', {
      type: 'button', textContent: ad, className: secili === deger ? 'on' : '', ariaPressed: String(secili === deger),
      onclick: () => { secili = deger; sayfa = 1; listele(); }
    });
    balonlar.replaceChildren(balon('Tümü', null), ...liste.map(k => balon(`${k.ad || 'Kategorisiz'} (${k.n})`, k.ad)));
  };
  const sayfalar = yap('div', { className: 'form-row' });

  async function listele() {
    const no = ++sira;
    try {
      const soru = new URLSearchParams({ sayfa, q: ara.value.trim() });
      if (secili !== null) soru.set('kategori', secili);
      const v = await istek('/?' + soru);
      if (no !== sira||!current()) return; // eski aramanın cevabı
      const son = Math.max(1, Math.ceil(v.toplam / v.boy));
      if (sayfa > son) { sayfa = son; return listele(); }
      // Seçili kategoride kayıt kalmadıysa tümüne dön
      if (secili !== null && v.kategoriler && !v.kategoriler.some(k => k.ad === secili)) { secili = null; return listele(); }
      balonCiz(v.kategoriler || []);
      mesaj.textContent = ''; mesaj.className = 'msg';
      govde.replaceChildren(...v.satirlar.map(s => {
        const link = yap('a', { textContent: s.ad, title: s.url, target: '_blank', rel: 'noopener noreferrer' });
        if (/^https?:\/\//i.test(s.url)) link.href = s.url;
        const say = yap('td', { textContent: s.tik });
        link.onclick = link.onauxclick = () => {
          say.textContent = ++s.tik;
          istek('/tik', { method: 'POST', body: JSON.stringify({ id: s.id }), keepalive: true }).catch(hata);
        };
        return yap('tr', {}, yap('td', {}, link), yap('td', { textContent: s.kategori }), yap('td', { textContent: s.notu }), say,
          yap('td', {},
            dugme('Düzenle', () => {
              duzenlenen = s.id; ad.value = s.ad; url.value = s.url; kategori.value = s.kategori; notu.value = s.notu;
              kaydetBtn.textContent = 'Güncelle'; ad.focus();
            }),
            dugme('Sil', async () => {
              if (!confirm(s.ad + ' silinsin mi?')) return;
              try { await istek('/?id=' + s.id, { method: 'DELETE' }); await listele(); } catch (e) { hata(e); }
            }, 'btn-danger')));
      }));
      if (!v.satirlar.length) govde.append(yap('tr', {}, yap('td', { colSpan: 5, textContent: 'Kayıt yok.' })));
      const onceki = dugme('‹ Önceki', () => { sayfa--; listele(); }), sonraki = dugme('Sonraki ›', () => { sayfa++; listele(); });
      onceki.disabled = sayfa <= 1; sonraki.disabled = sayfa >= son;
      sayfalar.replaceChildren(onceki, yap('span', { textContent: `Sayfa ${sayfa} / ${son} · ${v.toplam} kayıt` }), sonraki);
    } catch (e) { hata(e); }
  }

  const adres = yap('input', { placeholder: 'https://….workers.dev' });
  const baglanti = yap('details', {}, yap('summary', { textContent: 'Bağlantı ayarı (Cloudflare Worker adresi)' }),
    yap('div', { className: 'form-row' }, adres, dugme('Adresi kaydet', async () => {
      try {
        api = adres.value.trim().replace(/\/+$/, '');
        if (!api.startsWith('https://')) throw new Error('Adres https:// ile başlamalı.');
        if(!current())return;
        await setDoc(ayar, { url: api });
        baglanti.open = false; await listele();
      } catch (e) { hata(e); }
    })));

  // Tarayıcının "yer imlerini dışa aktar" HTML dosyasını okur
  const dosya = yap('input', { type: 'file', accept: '.html,.htm,text/html', hidden: true });
  const aktarBtn = dugme('Yer imlerini içe aktar', () => dosya.click());
  dosya.onchange = async () => {
    try {
      if (!dosya.files[0]) return;
      const belge = new DOMParser().parseFromString(await dosya.files[0].text(), 'text/html');
      const bulunan = new Map();
      for (const a of belge.querySelectorAll('a[href]')) {
        const adres = a.getAttribute('href');
        if (!/^https?:\/\//i.test(adres) || adres.length > 1000) continue;
        // Bağlantının klasörü: içinde bulunduğu listenin başlığı
        const klasor = a.closest('dl')?.parentElement?.querySelector(':scope > h3')?.textContent || '';
        bulunan.set(adres, { ad: a.textContent.trim() || adres, url: adres, kategori: klasor });
      }
      const liste = [...bulunan.values()];
      if (!liste.length) throw new Error('Dosyada yer imi bulunamadı.');
      if (!confirm(`${liste.length} yer imi bulundu. İçe aktarılsın mı? Kayıtlı adresler atlanır.`)) return;
      aktarBtn.disabled = true;
      let eklenen = 0;
      for (let i = 0; i < liste.length; i += 500) {
        mesaj.className = 'msg'; mesaj.textContent = `Aktarılıyor: ${i} / ${liste.length}`;
        eklenen += (await istek('/aktar', { method: 'POST', body: JSON.stringify({ liste: liste.slice(i, i + 500) }) })).eklenen;
      }
      sayfa = 1; await listele();
      mesaj.textContent = `${eklenen} yer imi eklendi, ${liste.length - eklenen} tanesi zaten kayıtlıydı.`;
    } catch (e) { hata(e); }
    finally { aktarBtn.disabled = false; dosya.value = ''; }
  };

  kok.append(baglanti, yap('div', { className: 'form-row' }, aktarBtn, dosya),
    yap('div', { className: 'form-row' }, ad, url, kategori, notu, kaydetBtn, dugme('Temizle', temizle)),
    ara, balonlar, mesaj,
    yap('div', { className: 'table-wrap' }, yap('table', {},
      yap('thead', {}, yap('tr', {}, ...['Site', 'Kategori', 'Not', 'Tık', ''].map(t => yap('th', { textContent: t })))), govde)),
    sayfalar);

  try { api = (await getDoc(ayar)).data()?.url || ''; } catch (e) { hata(e); }
  if(!current())return;
  adres.value = api;
  if (api) listele(); else baglanti.open = true;
}
