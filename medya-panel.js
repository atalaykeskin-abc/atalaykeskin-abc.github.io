import {bilgiAl,yukle,kaldir,pdfAl,gorselYukle} from '/yayin.js?v=panel2';
import {BELGELER} from '/belge-tanimlari.js?v=panel2';
import {el,buton,boyut,medyaListesi,medyaDegistir,medyaURL,gorselOnizleme} from '/medya.js?v=panel2';
const $=id=>document.getElementById(id);
let basladi=false,resimler=[],islem=0,thumbTemizle=[],listeSirasi=0;
function mesaj(n,text,hata=false){n.className='msg'+(hata?' err':'');n.textContent=text;}
function indir(url,name){el('a',{href:url,download:name}).click();}
export async function medyaPanelBaslat(){
  if(basladi)return;basladi=true;
  $('belge-filter').onchange=()=>document.querySelectorAll('.document-card').forEach(c=>c.hidden=$('belge-filter').value!=='all'&&c.dataset.dil!==$('belge-filter').value);
  $('belge-refresh').onclick=belgeleriCiz;
  $('medya-search').oninput=resimleriCiz;$('medya-arsiv').onchange=resimleriCiz;$('medya-refresh').onclick=resimleriYenile;
  $('medya-form').onsubmit=async e=>{
    e.preventDefault();const f=$('medya-file').files[0],btn=$('medya-yukle'),m=$('medya-msg');if(!f)return mesaj(m,'Önce bir resim seçin.',true);btn.disabled=true;
    try{const x=await gorselYukle(f,t=>mesaj(m,t));Object.assign(x,{ad:($('medya-ad').value.trim()||f.name).slice(0,200),alt:$('medya-alt').value.trim().slice(0,400),dil:$('medya-dil').value,zaman:Date.now(),arsiv:false});await medyaDegistir(list=>list.unshift(x));$('medya-form').reset();mesaj(m,'Görsel kitaplığa eklendi. İçerik düzenleyicisinde Kütüphaneden seç ile kullanın.');await resimleriYenile();}
    catch(e){mesaj(m,e.message||'Görsel yüklenemedi.',true);}finally{btn.disabled=false;}
  };
  await Promise.allSettled([belgeleriCiz(),resimleriYenile()]);
}
async function belgeleriCiz(){
  if(islem)return;const list=$('belge-list');list.replaceChildren();
  await Promise.all(BELGELER.map(async b=>{
    const durum=el('p',{className:'msg',textContent:'Durum okunuyor…'}),file=el('input',{type:'file',accept:'application/pdf,.pdf',id:'pdf-'+b.id}),m=el('p',{className:'msg',role:'status'}),reset=buton('Varsayılana dön',()=>calistir(async()=>{if(!confirm(b.ad+' için paneldeki dosya kaldırılsın ve özgün PDF’ye dönülsün mü?'))return;await kaldir(b.id);mesaj(m,'Özgün PDF yeniden etkin.');}),'btn-danger');
    let meta=null;
    const guncelle=async()=>{try{meta=await bilgiAl(b.id);durum.textContent=meta?'Panel sürümü · '+meta.ad+(meta.boyut?' · '+boyut(meta.boyut):'')+(meta.sayfa?' · '+meta.sayfa+' sayfa':''):'Özgün dosya kullanılıyor';reset.disabled=!meta;}catch(e){durum.textContent='Durum okunamadı: '+e.message;durum.classList.add('err');}};
    const upload=buton('Seçilen PDF’yi yayınla',()=>calistir(async()=>{
      const f=file.files[0];if(!f)throw new Error('Önce bir PDF seçin.');if(!confirm(b.ad+' alanı bu PDF ile güncellensin mi? Diğer dildeki belgeler değişmez.'))return;
      await yukle(b.id,f,t=>mesaj(m,t));file.value='';mesaj(m,'Yüklendi ve yayınlandı. Katalog sayfaları varsa otomatik güncellendi.');
    }),'btn-primary');
    const download=buton('PDF indir',async()=>{download.disabled=true;try{const x=await bilgiAl(b.id);if(x){const u=URL.createObjectURL(await pdfAl(b.id,x));indir(u,x.ad||b.ad+'.pdf');setTimeout(()=>URL.revokeObjectURL(u),60000);}else indir(b.varsayilan,b.varsayilan.split('/').pop());}catch(e){mesaj(m,e.message,true);}finally{download.disabled=false;}});
    async function calistir(fn){islem++;upload.disabled=reset.disabled=file.disabled=true;$('belge-refresh').disabled=true;try{mesaj(m,'');await fn();await guncelle();}catch(e){mesaj(m,e.message||e.code,true);}finally{islem--;upload.disabled=file.disabled=false;reset.disabled=!meta;$('belge-refresh').disabled=islem>0;}}
    const card=el('article',{className:'document-card'});card.dataset.dil=b.dil;card.hidden=$('belge-filter').value!=='all'&&$('belge-filter').value!==b.dil;
    card.append(el('div',{className:'card-heading'},el('span',{className:'file-icon',textContent:'PDF'}),el('div',{},el('span',{className:'eyebrow',textContent:b.dil==='en'?'ENGLISH':'TÜRKÇE'}),el('h3',{textContent:b.ad}))),durum,el('label',{},'Yeni PDF seç',file),el('div',{className:'form-row'},upload,el('a',{className:'btn btn-secondary',href:b.gorunum||'/belge.html?tur='+b.id,target:'_blank',rel:'noopener noreferrer',textContent:b.tur==='katalog'?'Kitabı aç ↗':'Belgeyi aç ↗'}),download,reset),m);list.append(card);await guncelle();
  }));
}
async function resimleriYenile(){
  const m=$('medya-liste-msg'),no=++listeSirasi;mesaj(m,'Kitaplık okunuyor…');
  try{const v=await medyaListesi();if(no!==listeSirasi)return;resimler=v;resimleriCiz();}catch(e){if(no===listeSirasi)mesaj(m,'Kitaplık okunamadı: '+e.message,true);}
}
function resimleriCiz(){
  const list=$('medya-list'),q=$('medya-search').value.toLocaleLowerCase('tr-TR'),arsiv=$('medya-arsiv').checked;
  const sec=resimler.filter(x=>Boolean(x.arsiv)===arsiv&&`${x.ad} ${x.alt||''}`.toLocaleLowerCase('tr-TR').includes(q));thumbTemizle.forEach(fn=>fn());thumbTemizle=[];list.replaceChildren();mesaj($('medya-liste-msg'),sec.length?sec.length+' görsel'+(arsiv?' arşivde':' kitaplıkta'):(q?'Eşleşen görsel yok.':arsiv?'Arşiv boş.':'Henüz görsel yüklenmedi. İlk resminizi yukarıdan ekleyin.'));
  for(const x of sec){
    const img=el('img',{alt:x.alt||x.ad,loading:'lazy'}),card=el('article',{className:'media-card'});
    const archive=buton(arsiv?'Arşivden çıkar':'Arşivle',async()=>{if(!confirm(arsiv?'Bu görsel kitaplığa geri alınsın mı?':'Kitaplıktan arşivlensin mi? Sitede kullanıldığı yerler ve dosya korunur.'))return;archive.disabled=true;try{await medyaDegistir(list=>{const n=list.find(y=>y.id===x.id);if(n)n.arsiv=!arsiv;});await resimleriYenile();}catch(e){mesaj($('medya-liste-msg'),e.message,true);}finally{archive.disabled=false;}});
    card.append(el('div',{className:'media-thumb'},img),el('div',{className:'media-copy'},el('h3',{textContent:x.ad}),el('p',{textContent:x.alt||'Alternatif açıklama eklenmemiş'}),el('small',{textContent:(x.genislik||'—')+' × '+(x.yukseklik||'—')+' · '+boyut(x.boyut)+' · '+(x.dil==='ortak'?'Ortak':x.dil?.toUpperCase()||'Ortak')}),el('div',{className:'form-row'},buton('Düzenle',()=>resimDuzenle(x)),buton('İndir',async()=>{try{indir(await medyaURL(x.id),x.ad.replace(/\.[^.]+$/,'')+(x.mime==='image/png'?'.png':'.webp'));}catch(e){mesaj($('medya-liste-msg'),e.message,true);}}),archive)));list.append(card);thumbTemizle.push(gorselOnizleme(img,x.id));
  }
}
function resimDuzenle(x){
  const d=el('dialog',{className:'medya-dialog small-dialog'}),form=el('form'),ad=el('input',{value:x.ad,required:true,maxLength:200}),alt=el('textarea',{value:x.alt||'',rows:3,maxLength:400}),dil=el('select'),m=el('p',{className:'msg',role:'status'});for(const [v,t]of [['ortak','Ortak'],['tr','Türkçe'],['en','English']])dil.append(el('option',{value:v,textContent:t}));dil.value=x.dil||'ortak';const save=el('button',{className:'btn btn-primary',type:'submit',textContent:'Kitaplık bilgisini kaydet'});
  form.append(el('label',{},'Görsel adı',ad),el('label',{},'Seçim sırasında önerilecek alternatif açıklama',alt),el('label',{},'Dil etiketi',dil),el('p',{className:'muted',textContent:'Sitedeki her kullanımın alternatif metni içerik düzenleyicisinden ayrıca değiştirilebilir.'}),save,m);d.append(el('div',{className:'dialog-head'},el('h2',{textContent:'Görsel bilgisi'}),buton('Kapat',()=>d.close())),form);form.onsubmit=async e=>{e.preventDefault();save.disabled=true;try{await medyaDegistir(list=>{const n=list.find(y=>y.id===x.id);if(!n)throw new Error('Görsel kitaplıkta bulunamadı.');if((n.rev||n.zaman)!==(x.rev||x.zaman))throw new Error('Görsel bilgisi başka oturumda değişti. Kitaplığı yenileyin.');Object.assign(n,{ad:ad.value.trim()||x.ad,alt:alt.value.trim(),dil:dil.value,rev:crypto.randomUUID()});});d.close();await resimleriYenile();}catch(e){mesaj(m,e.message,true);}finally{save.disabled=false;}};d.addEventListener('close',()=>d.remove(),{once:true});d.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();d.close();}});document.body.append(d);d.showModal();
}
