// Özel PDF ve resimler: icerikler. Yalnız üye/admin okur; yalnız admin yazar.
import {dbAl} from '/yetki.js';
import {doc,setDoc,getDoc,getDocs,deleteDoc,collection,query,where,Bytes,runTransaction} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
const PARCA=900000,EN_BUYUK=10*1024*1024,izinli=['application/pdf','image/png','image/jpeg','image/webp'];
const ref=id=>doc(dbAl(),'icerikler',id),yap=(tag,props={},...alt)=>{const n=Object.assign(document.createElement(tag),props);n.append(...alt);return n;};
let onbellek=null,okundu=0,epoch=0;const acikURL=new Set();
const halaAyni=no=>{if(no!==epoch)throw new Error('Oturum değişti; dosya işlemi durduruldu.');};
export function kaynakTemizle(){epoch++;onbellek=null;okundu=0;document.querySelectorAll('dialog[data-kaynak]').forEach(d=>d.close());for(const u of acikURL)URL.revokeObjectURL(u);acikURL.clear();}
export async function listele(yenile=false){
  if(!yenile&&onbellek&&Date.now()-okundu<15000)return onbellek;
  const no=epoch,s=await getDocs(query(collection(dbAl(),'icerikler'),where('tip','==','kaynak')));
  if(no!==epoch)return [];
  onbellek=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.zaman-a.zaman);okundu=Date.now();return onbellek;
}
async function dosyaURL(k){
  const no=epoch;
  if(!Number.isInteger(k.parca)||k.parca<1||k.parca>12||!izinli.includes(k.mime||'application/pdf'))throw new Error('Geçersiz dosya kaydı.');
  const p=[];for(let i=0;i<k.parca;i++){const s=await getDoc(ref(`${k.id}_p${i}`));halaAyni(no);if(!s.exists())throw new Error('Dosyanın bir parçası eksik.');p.push(s.data().v.toUint8Array());}
  const u=URL.createObjectURL(new Blob(p,{type:k.mime||'application/pdf'}));acikURL.add(u);return u;
}
const birak=u=>{URL.revokeObjectURL(u);acikURL.delete(u);};
export async function indir(k){const no=epoch,u=await dosyaURL(k);if(no!==epoch){birak(u);return;}yap('a',{href:u,download:k.dosya}).click();setTimeout(()=>birak(u),60000);}
async function parcaSil(id,n){await Promise.allSettled(Array.from({length:n},(_,i)=>deleteDoc(ref(`${id}_p${i}`))));}
export async function sil(k){
  await runTransaction(dbAl(),async tx=>{const s=await tx.get(ref(k.id));if(!s.exists())return;if((s.data().rev||s.data().duzenleme||s.data().zaman)!==(k.rev||k.duzenleme||k.zaman))throw new Error('Kaynak başka oturumda değişti. Listeyi yenileyin.');tx.delete(ref(k.id));});await parcaSil(k.id,k.parca);onbellek=null;
}
export async function guncelle(k,v){
  if(!['tr','en','ortak'].includes(v.dil))throw new Error('Geçersiz dil etiketi.');
  await runTransaction(dbAl(),async tx=>{const s=await tx.get(ref(k.id));if(!s.exists())throw new Error('Kaynak bulunamadı.');if((s.data().rev||s.data().duzenleme||s.data().zaman)!==(k.rev||k.duzenleme||k.zaman))throw new Error('Kaynak başka oturumda değişti. Listeyi yenileyin.');tx.update(ref(k.id),{ad:String(v.ad||k.ad).slice(0,200),aciklama:String(v.aciklama||'').slice(0,1000),dil:v.dil,duzenleme:Date.now(),rev:crypto.randomUUID()});});onbellek=null;
}
export async function yukle(dosya,ad,aciklama,durum=()=>{},dil='ortak'){
  if(!dosya.size||dosya.size>EN_BUYUK)throw new Error('Dosya en fazla 10 MB olabilir.');
  if(!['tr','en','ortak'].includes(dil))throw new Error('Geçersiz dil etiketi.');
  const veri=new Uint8Array(await dosya.arrayBuffer());let mime='';
  if(String.fromCharCode(...veri.slice(0,5))==='%PDF-')mime='application/pdf';
  else if(veri[0]===137&&String.fromCharCode(...veri.slice(1,4))==='PNG')mime='image/png';
  else if(veri[0]===255&&veri[1]===216&&veri[2]===255)mime='image/jpeg';
  else if(String.fromCharCode(...veri.slice(0,4))==='RIFF'&&String.fromCharCode(...veri.slice(8,12))==='WEBP')mime='image/webp';
  if(!mime)throw new Error('Yalnız PDF, PNG, JPEG ve WebP kabul edilir.');
  if(mime.startsWith('image/')){const b=await createImageBitmap(new Blob([veri],{type:mime}));try{if(b.width*b.height>40000000)throw new Error('Görsel en fazla 40 megapiksel olabilir.');}finally{b.close();}}
  const id='k'+crypto.randomUUID(),parca=Math.ceil(veri.length/PARCA);
  try{for(let i=0;i<parca;i++){durum(`Yükleniyor: ${i+1} / ${parca}`);await setDoc(ref(`${id}_p${i}`),{tip:'parca',v:Bytes.fromUint8Array(veri.slice(i*PARCA,(i+1)*PARCA))});}
    await setDoc(ref(id),{tip:'kaynak',ad:String(ad||dosya.name.replace(/\.[^.]+$/,'')).slice(0,200),aciklama:String(aciklama||'').slice(0,1000),dosya:dosya.name.slice(0,200),mime,dil,boyut:dosya.size,parca,zaman:Date.now()});
  }catch(e){await parcaSil(id,parca);throw e;}onbellek=null;
}
const metin=lang=>lang==='en'?{preview:'Preview',download:'Download',delete:'Delete',edit:'Edit',empty:'No resources have been published.',none:'No matching resources.',shared:'Shared',wait:'Loading the file…',close:'Close',failed:'The file could not be loaded.'}:{preview:'Önizle',download:'İndir',delete:'Sil',edit:'Düzenle',empty:'Henüz kaynak yüklenmedi.',none:'Eşleşen kaynak yok.',shared:'Ortak',wait:'Dosya yükleniyor…',close:'Kapat',failed:'Dosya okunamadı.'};
export async function onizle(k,lang='tr'){
  const no=epoch,t=metin(lang),d=yap('dialog',{className:'resource-preview'});d.dataset.kaynak='true';d.setAttribute('aria-label',k.ad);let url=null;
  const status=yap('p',{className:'msg',textContent:t.wait}),body=yap('div',{className:'resource-preview-body'}),close=yap('button',{className:'btn btn-secondary',type:'button',textContent:t.close,onclick:()=>d.close()}),download=yap('button',{className:'btn btn-primary',type:'button',textContent:t.download,disabled:true,onclick:()=>{if(no===epoch&&url)yap('a',{href:url,download:k.dosya}).click();}});
  d.append(yap('div',{className:'dialog-head'},yap('strong',{textContent:k.ad}),yap('div',{className:'form-row'},download,close)),status,body);document.body.append(d);d.addEventListener('close',()=>{if(url)birak(url);d.remove();},{once:true});d.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();d.close();}});d.showModal();
  try{url=await dosyaURL(k);if(!d.isConnected){birak(url);return;}status.textContent=(k.mime||'application/pdf')==='application/pdf'?(lang==='en'?'Use Download if the PDF does not display on your phone.':'PDF telefonunuzda görünmezse İndir düğmesini kullanın.') : '';body.append((k.mime||'application/pdf')==='application/pdf'?yap('iframe',{src:url,title:k.ad}):yap('img',{src:url,alt:k.ad}));download.disabled=false;}
  catch(e){if(no===epoch&&d.isConnected){status.textContent=t.failed+' '+(e.code||e.message);status.className='msg err';}}
}
async function duzenle(k,hata,gecerli){
  const d=yap('dialog',{className:'medya-dialog small-dialog'});d.dataset.kaynak='true';const form=yap('form'),ad=yap('input',{value:k.ad,required:true,maxLength:200}),aciklama=yap('textarea',{value:k.aciklama||'',rows:3,maxLength:1000}),dil=yap('select');for(const [value,textContent]of [['ortak','Ortak'],['tr','Türkçe'],['en','English']])dil.append(yap('option',{value,textContent}));dil.value=k.dil||'ortak';const m=yap('p',{className:'msg',role:'status'}),save=yap('button',{className:'btn btn-primary',type:'submit',textContent:'Kaydet'});
  d.append(yap('div',{className:'dialog-head'},yap('h2',{textContent:'Kaynak bilgisi'}),yap('button',{className:'btn btn-secondary',type:'button',textContent:'Kapat',onclick:()=>d.close()})),form);form.append(yap('label',{},'Başlık',ad),yap('label',{},'Açıklama',aciklama),yap('label',{},'Dil',dil),save,m);document.body.append(d);
  const done=new Promise(r=>d.addEventListener('close',()=>{d.remove();r();},{once:true}));form.onsubmit=async e=>{e.preventDefault();if(!gecerli()||save.disabled)return;save.disabled=true;try{await guncelle(k,{ad:ad.value.trim(),aciklama:aciklama.value.trim(),dil:dil.value});d.close();}catch(e){m.textContent=e.message;}finally{save.disabled=false;}};d.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();d.close();}});d.showModal();return done;
}
export async function ciz(ul,{ara='',dil='all',tur='all',uiDil='tr',silVar=false,duzenleVar=false,hata=()=>{},yenile=false,sayim,gecerli=()=>true}={}){
  const hepsi=await listele(yenile);if(!gecerli())return hepsi.length;
  const katla=x=>String(x).replace(/[Iİı]/g,'i').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),q=katla(ara.trim()),t=metin(uiDil);
  const sec=hepsi.filter(k=>katla(`${k.ad} ${k.aciklama||''}`).includes(q)&&(dil==='all'||(k.dil||'ortak')===dil)&& (tur==='all'||(tur==='pdf'?(k.mime||'application/pdf')==='application/pdf':(k.mime||'').startsWith('image/'))));
  const btn=(ad,fn,cls='btn-secondary')=>yap('button',{type:'button',className:'btn '+cls,textContent:ad,onclick:async e=>{const b=e.currentTarget;if(!gecerli()||b.disabled)return;b.disabled=true;try{await fn();}catch(x){if(gecerli())hata(x);}finally{b.disabled=false;}}});
  ul.replaceChildren(...sec.map(k=>yap('li',{className:'resource-row'},yap('span',{className:'file-icon',textContent:(k.mime||'application/pdf')==='application/pdf'?'PDF':'IMG'}),yap('div',{className:'resource-info'},yap('strong',{textContent:k.ad}),yap('p',{textContent:k.aciklama||''}),yap('small',{textContent:[(k.boyut/1048576).toFixed(1)+' MB',(k.dil||'ortak')==='ortak'?t.shared:k.dil.toUpperCase(),new Date(k.zaman).toLocaleDateString(uiDil==='en'?'en-GB':'tr-TR')].join(' · ')})),yap('div',{className:'resource-actions'},btn(t.preview,()=>onizle(k,uiDil)),btn(t.download,()=>indir(k),'btn-primary'),...(duzenleVar?[btn(t.edit,async()=>{await duzenle(k,hata,gecerli);if(gecerli())await ciz(ul,{ara,dil,tur,uiDil,silVar,duzenleVar,hata,yenile:true,sayim,gecerli});})]:[]),...(silVar?[btn(t.delete,async()=>{if(confirm(k.ad+' silinsin mi?')){if(!gecerli())return;await sil(k);if(gecerli())await ciz(ul,{ara,dil,tur,uiDil,silVar,duzenleVar,hata,yenile:true,sayim,gecerli});}},'btn-danger')]:[])))));
  if(!sec.length)ul.append(yap('li',{className:'empty-state',textContent:q||dil!=='all'||tur!=='all'?t.none:t.empty}));if(sayim)sayim({toplam:hepsi.length,gorunen:sec.length});return hepsi.length;
}
addEventListener('pagehide',kaynakTemizle);
