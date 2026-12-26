import { dbAl } from '/yetki.js';
import { bilgiAl } from '/yayin.js?v=panel2';
import { medyaSec,medyaURL } from '/medya.js?v=panel2';
import { doc, runTransaction } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const BOLUM = { top: 'Ana bölüm', hakkimda: 'Hakkımda', uzmanlik: 'Uzmanlık', projeler: 'Projeler', yolculuk: 'Kariyer', iletisim: 'İletişim', footer: 'Alt bilgi' };
const OGE = '.ek,.grid>article,.tile,.project,.step,.badge,.about-copy>p,.actions>a,#iletisim a.btn';
const $ = id => document.getElementById(id);
const yap = (tag, props = {}, ...alt) => { const e = Object.assign(document.createElement(tag), props); e.append(...alt); return e; };
let veri, kaynak, aktif, tumVeri, kayitHam = null, dil = 'tr', owner = () => false, inputHandler = null;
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
const dugme = (ad, is, cls = 'btn-secondary') => { const valid=owner; return yap('button', { type: 'button', className: 'btn ' + cls, textContent: ad, onclick: event => { if(valid())return is(event); } }); };

function resimYukle(img, ciz) {
  const sec=yap('input',{type:'file',accept:'image/png,image/jpeg,image/webp',onchange:async e=>{
    const file=e.target.files[0];if(!file)return;
    try{if(file.size>10*1024*1024)throw new Error('Resim en fazla 10 MB olabilir.');
      const b=await createImageBitmap(file);try{if(b.width*b.height>40000000)throw new Error('Görsel çok büyük.');const o=Math.min(1,800/Math.max(b.width,b.height)),c=yap('canvas',{width:Math.max(1,Math.round(b.width*o)),height:Math.max(1,Math.round(b.height*o))});c.getContext('2d').drawImage(b,0,0,c.width,c.height);img.src=c.toDataURL('image/webp',.86);delete img.dataset.medya;}finally{b.close();}ciz();}
    catch(x){alert(x.message||'Resim okunamadı.');}
  }});
  return yap('div',{className:'image-controls'},sec,dugme('Kütüphaneden seç',async()=>{const x=await medyaSec();if(!x)return;img.dataset.medya=x.id;img.src=BOS_RESIM;img.alt=x.alt||x.ad;ciz();}));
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
    const s=el.getAttribute('src')||'',thumb=yap('img',{className:'editor-thumb',alt:el.alt||'Görsel önizlemesi',src:s});
    if(el.dataset.medya)medyaURL(el.dataset.medya).then(url=>thumb.src=url).catch(()=>{});
    hedef.append(thumb);
    hedef.append(alan('Resim adresi (URL ile değiştirmek için)',s.startsWith('data:')?'':s,x=>{el.setAttribute('src',x);delete el.dataset.medya;}));
    hedef.append(yap('label',{},'Yeni resim yükle',resimYukle(el,ciz)),alan('Resim açıklaması',el.alt,x=>el.alt=x));
  }
  for (const n of [...el.childNodes]) {
    if (n.nodeType === 1) gez(n, hedef, ciz);
    else if (n.nodeType === 3 && n.nodeValue.trim()) { const ad=el.closest('h1,h2,h3')?'Başlık metni':el.tagName==='A'?'Bağlantı metni':el.closest('p')?'Paragraf metni':el.classList.contains('eyebrow')?'Üst etiket':'Metin';hedef.append(alan(ad,n.nodeValue,x=>n.nodeValue=x)); }
  }
}

const govde = id => kaynak.getElementById(id) || kaynak.querySelector(id);

function bolumCiz(id) {
  const p = $('p-icerik');
  const asil = govde(id);
  if (!asil) { p.textContent = 'Bu bölüm sayfada bulunamadı.'; return; }
  const kopya = asil.cloneNode(false);
  kopya.innerHTML = veri.html[id] ?? asil.innerHTML;
  let ilk=true;
  const ciz = () => {
    if(!ilk)kirli();ilk=false;
    veri.html[id] = kopya.innerHTML;
    const f = yap('div');
    for (const c of kopya.children) gez(c, f, ciz);
    f.oninput = () => veri.html[id] = kopya.innerHTML;
    const ekler = yap('div', { className: 'form-row' }, yap('strong', { textContent: 'Yeni eleman:' }),
      ...Object.keys(YENI).map(t => dugme('+ ' + t, () => { ekleOge(kopya, t); ciz(); f.lastElementChild?.scrollIntoView({ block: 'nearest' }); })));
    const menuSil = veri.ek.some(e => e.id === id) ? [dugme('Bu menüyü ve içeriğini sil', () => {
      if (!confirm('Menü ve içeriği silinsin mi?')) return;
      veri.ek = veri.ek.filter(e => e.id !== id); delete veri.html[id];kirli();sekmeSil(id);
    }, 'btn-danger')] : [];
    p.replaceChildren(ekler, f, yap('div', { className: 'form-row' }, ...menuSil, ...(menuSil.length ? [] : [dugme('Bu bölümü varsayılana döndür', () => {
      if (confirm('Bölüm ilk haline dönsün mü?')) { delete veri.html[id];kirli();bolumCiz(id); }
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
  const goster = () => { on.src = a[anahtar] || varsayilan; on.hidden = a[anahtar] === '';if(a[anahtar+'Medya'])medyaURL(a[anahtar+'Medya']).then(url=>on.src=url).catch(()=>{}); };
  goster();
  const sec = yap('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp', onchange: async e => {
    const f=e.target.files[0];if(!f)return;
    try{if(f.size>10*1024*1024)throw new Error('Görsel en fazla 10 MB olabilir.');const b=await createImageBitmap(f);
      try{if(b.width*b.height>40000000)throw new Error('Görsel çok büyük.');const o=Math.min(1,boyut/Math.max(b.width,b.height)),c=yap('canvas',{width:Math.max(1,Math.round(b.width*o)),height:Math.max(1,Math.round(b.height*o))});c.getContext('2d').drawImage(b,0,0,c.width,c.height);a[anahtar]=c.toDataURL('image/webp',.88);delete a[anahtar+'Medya'];goster();kirli();}finally{b.close();}
    }catch(x){alert(x.message||'Görsel okunamadı.');}
  } });
  return yap('fieldset', {}, yap('label', {}, ad, sec), on, yap('div', { className: 'form-row' },
    dugme('Kütüphaneden seç',async()=>{const x=await medyaSec();if(!x)return;a[anahtar+'Medya']=x.id;a[anahtar]=varsayilan;goster();kirli();}),
    dugme('Gizle', () => { a[anahtar] = '';delete a[anahtar+'Medya'];goster();kirli(); }),
    dugme('Varsayılan', () => { delete a[anahtar];delete a[anahtar+'Medya'];goster();kirli(); })));
}

function paletVurgusu(a) {
  const h = new Date().getHours();
  const koyu = a.mod === 'dark' || (a.mod !== 'light' && (h < (a.bas ?? 8) || h >= (a.son ?? 18)));
  return a.palet === 'amblem' ? (koyu ? '#9d598b' : '#79466f') : '#c24c18';
}
function paletAlani(a) {
  const dugmeler = [], durum = yap('p', { id: 'site-palet-durum', className: 'muted', role: 'status' });
  const secenekler = [
    ['yesil', 'Mevcut yeşil', 'Endüstriyel yeşil / petrol · açık ve koyu', ['#102a3a', '#086d70', '#c24c18']],
    ['amblem', 'Amblem · mor ve altın', 'Erik moru, şampanya altın ve sıcak fildişi', ['#79466f', '#dfb476', '#b87992']]
  ];
  const guncelle = () => {
    const palet = a.palet === 'amblem' ? 'amblem' : 'yesil';
    for (const b of dugmeler) b.setAttribute('aria-pressed', String(b.dataset.palet === palet));
    durum.textContent = (palet === 'amblem' ? 'Amblem paleti' : 'Mevcut yeşil palet') + ' seçili. Açık/koyu modu aşağıdan seçilir. ' + (a.renk1 ? 'Özel vurgu renginiz korunuyor; isterseniz paletin varsayılanına dönebilirsiniz.' : 'Paletin varsayılan vurgu renkleri kullanılır.');
    const renk = $('site-vurgu'); if (renk && !a.renk1) renk.value = paletVurgusu(a);
  };
  const kartlar = yap('div', { className: 'theme-options' });
  for (const [id, ad, aciklama, renkler] of secenekler) {
    const ornek = yap('span', { className: 'theme-sample ' + id },
      yap('img', { src: '/amblem.png', alt: '', width: 94, height: 44 }),
      yap('span', { className: 'theme-colors' }, ...renkler.map(c => yap('i', { style: 'background:' + c }))));
    ornek.setAttribute('aria-hidden', 'true');
    const b = yap('button', { type: 'button', className: 'theme-choice', onclick: () => { a.palet = id; kirli(); guncelle(); } },
      ornek, yap('strong', { textContent: ad }), yap('span', { className: 'theme-description', textContent: aciklama }));
    b.dataset.palet = id; dugmeler.push(b); kartlar.append(b);
  }
  guncelle();
  return yap('fieldset', { className: 'site-theme-settings' }, yap('legend', { textContent: 'Site renk paleti · TR / EN ortak' }), kartlar, durum);
}

function ayarCiz() {
  const a = veri.ayar;
  if (dil === 'en') {
    const menu = ['#hakkimda', '#uzmanlik', '#projeler', '#yolculuk', '#iletisim'].map(h =>
      alan('İngilizce menü: ' + BOLUM[h.slice(1)], a.menu?.[h] || kaynak.querySelector(`#nav a[href="${h}"]`)?.textContent || '', x => (a.menu ||= {})[h] = x));
    $('p-icerik').replaceChildren(
      yap('p', { textContent: 'İngilizce başlık, açıklama ve menü metinleri. Renk paleti, açık/koyu modu, logo ve görünürlük iki dil için ortaktır.' }),
      dugme('Ortak tema ve renk ayarlarını aç', editorTemaSec),
      alan('İngilizce site başlığı', a.baslik || kaynak.title, x => a.baslik = x),
      alan('İngilizce arama motoru açıklaması', a.aciklama || kaynak.querySelector('meta[name=description]').content, x => a.aciklama = x),
      ...menu);
    return;
  }
  const sec = yap('select', { id: 'site-tema-modu', onchange: e => { a.mod = e.target.value; if (!a.renk1) $('site-vurgu').value = paletVurgusu(a); } },
    ...[['auto', 'Otomatik (saate göre)'], ['light', 'Her zaman açık'], ['dark', 'Her zaman koyu']].map(([value, t]) => yap('option', { value, textContent: t })));
  sec.value = a.mod || 'auto';
  const menu = ['#hakkimda', '#uzmanlik', '#projeler', '#yolculuk', '#iletisim'].map(h =>
    alan('Menü: ' + BOLUM[h.slice(1)], a.menu?.[h] || BOLUM[h.slice(1)], x => (a.menu ||= {})[h] = x));
  const goster = Object.keys(BOLUM).slice(1, 6).map(id => yap('label', {}, BOLUM[id] + ' görünsün', yap('input', {
    type: 'checkbox', checked: !(a.gizli || []).includes(id),
    onchange: e => a.gizli = e.target.checked ? (a.gizli || []).filter(x => x !== id) : [...(a.gizli || []), id]
  })));
  const vurgu = alan('Özel vurgu rengi (isteğe bağlı)', a.renk1 || paletVurgusu(a), x => { a.renk1 = x; $('site-palet-durum').textContent = 'Özel vurgu rengi taslakta seçildi; palet ve açık/koyu modu korunur. Değişiklik henüz yayınlanmadı.'; }, 'color');
  vurgu.querySelector('input').id = 'site-vurgu';
  $('p-icerik').replaceChildren(
    paletAlani(a),
    yap('label', {}, 'Açık / koyu modu', sec),
    yap('p', { className: 'muted', textContent: 'Bu seçim iki dil için başlangıç modudur. Ziyaretçi güneş/ay düğmesiyle geçici tercih yapabilir. Saatler otomatik modda kullanılır; kaydetmek için Her iki dili yayınla düğmesine basın.' }),
    alan('Açık tema başlangıç saati', String(a.bas ?? 8), x => a.bas = +x, 'number'),
    alan('Koyu tema başlangıç saati', String(a.son ?? 18), x => a.son = +x, 'number'),
    alan('Site başlığı', a.baslik || kaynak.title, x => a.baslik = x),
    alan('Arama motoru açıklaması', a.aciklama || kaynak.querySelector('meta[name=description]').content, x => a.aciklama = x),
    alan('Üst sol ad', a.marka || 'ATALAY KESKİN', x => a.marka = x),
    vurgu,
    dugme('Paletin varsayılan vurgu rengine dön', () => { delete a.renk1; $('site-vurgu').value = paletVurgusu(a); kirli(); $('site-palet-durum').textContent = 'Özel vurgu kaldırıldı; seçilen paletin açık/koyu varsayılanları kullanılacak. Değişiklik henüz yayınlanmadı.'; }),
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
      veri.ek.push(e);kirli();
      if (!e.href) bolumOlustur(e);
      sekmeEkle(e).click();
    }, 'btn-primary'));
}

function baglantiCiz(e) {
  $('p-icerik').replaceChildren(
    alan('Menü adı', e.ad, x => e.ad = x),
    alan('Bağlantı adresi', e.href, x => e.href = x),
    dugme('Bu menüyü sil', () => { veri.ek = veri.ek.filter(x => x !== e);kirli();sekmeSil(e.id); }, 'btn-danger'));
}

let degisiklik=false;
function kirli(){degisiklik=true;const e=$('editor-durum');if(e)e.textContent='Yayınlanmamış değişiklikler var';const m=$('m-site');if(m&&!$('p-kaydet')?.disabled)m.textContent='';}
addEventListener('beforeunload',e=>{if(degisiklik){e.preventDefault();e.returnValue='';}});
function yedekIndir(){const u=URL.createObjectURL(new Blob([JSON.stringify(tumVeri,null,2)],{type:'application/json'}));yap('a',{href:u,download:'site-icerik-yedegi-'+new Date().toISOString().slice(0,10)+'.json'}).click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
async function onizle(){
  const valid=owner;if(!valid())return;
  const d=kaynak.cloneNode(true);d.head.prepend(yap('base',{href:location.origin+'/'}));
  for(const e of veri.ek){if(e.href)continue;const s=d.createElement('section');s.id=e.id;s.innerHTML='<div class="wrap"></div>';d.querySelector('main').append(s);}
  for(const [id,html] of Object.entries(veri.html)){const n=d.getElementById(id);if(n)n.innerHTML=html;}
  d.querySelectorAll('script,iframe,object,embed').forEach(n=>n.remove());
  d.querySelectorAll('*').forEach(n=>[...n.attributes].forEach(a=>{if(/^on/i.test(a.name)||/^\s*javascript:/i.test(a.value))n.removeAttribute(a.name);}));
  const a=tumVeri.ayar||{},h=new Date().getHours();d.documentElement.dataset.theme=a.mod==='dark'||(a.mod!=='light'&&(h<(a.bas??8)||h>=(a.son??18)))?'dark':'light';
  d.documentElement.dataset.palette=a.palet==='amblem'?'amblem':'yesil';
  if(a.renk1)d.documentElement.style.setProperty('--pink',a.renk1);
  for(const id of a.gizli||[])d.getElementById(id)?.setAttribute('hidden','');
  for(const [href,text]of Object.entries({...a.menu,...veri.ayar.menu}))d.querySelectorAll('#nav a').forEach(n=>{if(n.getAttribute('href')===href)n.textContent=text;});
  for(const [key,cap,cls,src]of [['amblem','.brand','amblem','/amblem.png'],['gorsel','#iletisim','amblem-buyuk','/amblem-buyuk.webp']]){
    if(a[key]==='')continue;const img=yap('img',{src:a[key]||src,className:cls,alt:''});if(a[key+'Medya'])img.dataset.medya=a[key+'Medya'];const n=d.querySelector(cap);if(key==='amblem')n?.prepend(img);else n?.append(img);
  }
  for(const img of d.querySelectorAll('img[data-medya]'))try{img.src=await medyaURL(img.dataset.medya);}catch{}
  if(!valid())return;
  d.head.append(yap('style',{textContent:'.reveal{opacity:1!important;transform:none!important}body{overflow-x:hidden}'}));
  const dialog=yap('dialog',{className:'editor-preview'}),frame=yap('iframe',{title:(dil==='en'?'English':'Türkçe')+' taslak önizlemesi'});frame.setAttribute('sandbox','');frame.srcdoc='<!doctype html>'+d.documentElement.outerHTML;
  dialog.append(yap('div',{className:'dialog-head'},yap('strong',{textContent:'Yayınlanmamış '+(dil==='en'?'English':'Türkçe')+' taslak'}),dugme('Kapat',()=>dialog.close())),yap('p',{className:'muted',textContent:'Görsel önizleme; giriş ve dinamik araçlar çalıştırılmaz.'}),frame);document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dialog.close();}});dialog.showModal();
}
async function kaydet() {
  const valid=owner,m = $('m-site'),b=$('p-kaydet');if(!valid()||b.disabled)return;b.disabled=true;
  try {
    const json = JSON.stringify(tumVeri);
    if (new Blob([json]).size > 900000) throw new Error('İçerik çok büyük; yüklenen resimleri azaltın.');
    m.className = 'msg'; m.textContent = 'Kaydediliyor…';
    const ref = doc(dbAl(), 'yayin', 'site');
    await runTransaction(dbAl(), async tx => {
      if(!valid())throw new Error('Oturum değişti; yayın durduruldu.');
      const current = await tx.get(ref);
      if(!valid())throw new Error('Oturum değişti; yayın durduruldu.');
      const actual = current.exists() ? (current.data().json ?? null) : null;
      if (actual !== kayitHam) throw new Error('Panel kaydı başka bir sekmede değişmiş. Yeni değişikliklerin üzerine yazılmadı; metninizi kopyalayıp sayfayı yenileyin.');
      current.exists() ? tx.update(ref, { json }) : tx.set(ref, { json });
    });
    if(!valid())return;
    kayitHam = json;
    try{localStorage.setItem('site',json);}catch{}
    const ayni=JSON.stringify(tumVeri)===json;degisiklik=!ayni;m.textContent=ayni?'Türkçe ve İngilizce içerikler birlikte yayınlandı.':'Tıklama anındaki taslak yayınlandı. Bu sırada yaptığınız yeni değişiklikler henüz yayınlanmadı.';$('editor-durum').textContent=ayni?'Son değişiklikler yayında':'Yayınlanmamış yeni değişiklikler var';
  } catch (e) { if(valid()){m.className = 'msg err'; m.textContent = e.message || e.code;} }
  finally{if(valid())b.disabled=false;}
}

export function editorTemizle(){
  owner=()=>false;aktif=false;degisiklik=false;veri=kaynak=tumVeri=null;kayitHam=null;
  const root=$('site-yonetimi');if(inputHandler){root.removeEventListener('input',inputHandler);root.removeEventListener('change',inputHandler);}inputHandler=null;root.replaceChildren();
}
export async function editorBaslat(gecerli=()=>false) {
  if(!gecerli()||(aktif&&owner===gecerli))return;
  editorTemizle();owner=gecerli;const valid=gecerli;
  aktif = true;
  const kok = $('site-yonetimi');
  inputHandler=e=>{if(valid()&&e.target.id!=='editor-language')kirli();};
  kok.addEventListener('input',inputHandler);kok.addEventListener('change',inputHandler);
  const icerik = yap('div', { id: 'p-icerik' });
  const yayinDugmesi=Object.assign(dugme('Her iki dili yayınla',kaydet,'btn-primary'),{id:'p-kaydet'});
  const yedek=yap('input',{type:'file',accept:'application/json,.json',hidden:true,id:'editor-yedek'});
  yedek.onchange=async()=>{try{if(!valid())return;const f=yedek.files[0];if(!f)return;if(f.size>900000)throw new Error('Yedek en fazla 900 KB olabilir.');const v=JSON.parse(await f.text());if(!valid())return;if(!v.html||!v.ayar||!Array.isArray(v.ek)||Array.isArray(v.html)||typeof v.html!=='object'||typeof v.ayar!=='object')throw new Error('Geçerli bir site içerik yedeği değil.');if(!confirm('Türkçe ve İngilizce taslaklar bu yedekle değişsin mi? Yayınlamak için ayrıca yayınla düğmesine basmanız gerekir.'))return;tumVeri=v;$('editor-language').onchange();kirli();}catch(e){if(valid())alert(e.message);}finally{yedek.value='';}};
  const alt = yap('div', {className:'editor-save'},
    yap('div', { className: 'form-row' },yayinDugmesi,dugme('Taslağı önizle',onizle),dugme('İçerik yedeğini indir',yedekIndir),dugme('Yedeği içe aktar',()=>yedek.click()),yedek),
    yap('p',{id:'editor-durum',className:'muted',textContent:'Değişiklikler yayınla düğmesine basılana kadar taslaktır.'}),yap('div', { id: 'm-site', className: 'msg',role:'status' }));
  const tabs = yap('nav', { className: 'tabs' });
  const sec = (b, is, site) => {
    [...tabs.children].forEach(x => x.classList.toggle('on', x === b));
    icerik.hidden = alt.hidden = !site;
    is();
  };
  const ekle = (ad, is, site) => { const b = yap('button', { type: 'button', className: 'tab', textContent: ad, onclick: () => sec(b, is, site) }); tabs.append(b); return b; };
  const kutu = yap('div', { className: 'kutu' }, alt, icerik);
  kok.replaceChildren(tabs,kutu);
  alt.querySelectorAll('button').forEach(b=>b.disabled=true);
  try {
    const [html, english, kayit] = await Promise.all([
      fetch('/index.html', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('Türkçe kaynak okunamadı.'); return r.text(); }),
      fetch('/en/index.html', { cache: 'no-store' }).then(r => r.ok ? r.text() : null).catch(() => null),
      bilgiAl('site')
    ]);
    if(!valid())return;
    kaynaklar.tr = new DOMParser().parseFromString(html, 'text/html');
    if (english) kaynaklar.en = new DOMParser().parseFromString(english, 'text/html');
    kayitHam = kayit?.json ?? null;
    tumVeri = { html: {}, ayar: {}, ek: [], ...JSON.parse(kayitHam || '{}') };
    const dilSec = yap('select', { id: 'editor-language' },
      yap('option', { value: 'tr', textContent: 'Türkçe — TR' }),
      yap('option', { value: 'en', textContent: english ? 'English — EN' : 'English — önce /en/ dosyasını yükleyin', disabled: !english }));
    const languageBar = yap('div', { className: 'editor-language-bar' }, yap('label', {}, 'Düzenleme dili', dilSec),
      yap('span', { textContent: 'TR / EN taslakları ayrı tutulur. PDF dosyaları Belge merkezi, resimler Görsel kitaplığı ekranından yönetilir.', style: 'font-size:12px' }));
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
      tabs.firstElementChild.click();
    };
    dilSec.onchange = renderLanguage;
    renderLanguage();alt.querySelectorAll('button').forEach(b=>b.disabled=false);
  } catch (e) { if(valid()){aktif=false;icerik.textContent = 'İçerik okunamadı: ' + (e.code || e.message);} }
}
export function editorDiliSec(value){const s=$('editor-language');if(s&&[...s.options].some(o=>o.value===value&&!o.disabled)){s.value=value;s.onchange();}}
export function editorTemaSec(){editorDiliSec('tr');[...document.querySelectorAll('#site-yonetimi .tab')].find(b=>b.textContent==='Genel ayarlar')?.click();}
export const editorKirliMi=()=>degisiklik;
export const editorKirliTemizle=()=>{degisiklik=false;};
