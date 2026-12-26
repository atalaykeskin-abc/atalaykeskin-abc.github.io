import { dbAl } from '/yetki.js';
import { bilgiAl,dosyaAl } from '/yayin.js?v=panel2';
import { doc,runTransaction,serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
export const el=(tag,props={},...children)=>{const n=Object.assign(document.createElement(tag),props);n.append(...children);return n;};
export const buton=(text,fn,cls='btn-secondary')=>el('button',{type:'button',className:'btn '+cls,textContent:text,onclick:fn});
export const boyut=n=>n?new Intl.NumberFormat('tr-TR',{maximumFractionDigits:1}).format(n/1048576)+' MB':'—';
const urls=new Map();
export async function medyaListesi(){const x=await bilgiAl('medya');return JSON.parse(x?.json||'{"ogeler":[]}').ogeler||[];}
export async function medyaDegistir(fn){
  await runTransaction(dbAl(),async tx=>{const r=doc(dbAl(),'yayin','medya'),s=await tx.get(r),v=JSON.parse(s.exists()?(s.data().json||'{}'):'{}');v.ogeler||=[];fn(v.ogeler);if(v.ogeler.length>200)throw new Error('Kitaplık en fazla 200 görsel içerebilir.');const json=JSON.stringify(v);if(new Blob([json]).size>850000)throw new Error('Kitaplık kaydı çok büyük.');tx.set(r,{json,updatedAt:serverTimestamp()},{merge:true});});
  document.dispatchEvent(new CustomEvent('medya:degisti'));
}
export async function medyaURL(id){
  if(!/^gorsel-[\w-]+$/.test(id))throw new Error('Geçersiz görsel kimliği.');
  if(!urls.has(id))urls.set(id,(async()=>{const m=await bilgiAl(id);if(!m)throw new Error('Görsel bulunamadı.');return URL.createObjectURL(await dosyaAl(id,m));})().catch(e=>{urls.delete(id);throw e;}));return urls.get(id);
}
export function gorselOnizleme(img,id){
  let active=true,io=null;
  const stop=()=>{active=false;io?.disconnect();};
  const yukle=()=>medyaURL(id).then(url=>{if(active&&img.isConnected)img.src=url;}).catch(()=>{if(active&&img.isConnected)img.alt='Görsel okunamadı';});
  if(!('IntersectionObserver'in window)){yukle();return stop;}
  io=new IntersectionObserver(entries=>{if(active&&entries.some(e=>e.isIntersecting)){io.disconnect();yukle();}},{rootMargin:'200px'});io.observe(img);return stop;
}
export function resimleriUygula(kok=document){
  const stops=[...kok.querySelectorAll('img[data-medya]')].map(img=>gorselOnizleme(img,img.dataset.medya));
  return()=>stops.forEach(stop=>stop());
}
export async function medyaSec(){
  const dialog=el('dialog',{className:'medya-dialog'}),body=el('div',{className:'medya-grid'}),msg=el('p',{className:'msg',textContent:'Kitaplık yükleniyor…'}),search=el('input',{type:'search',placeholder:'Görsel ara',ariaLabel:'Görsel ara'});
  let chosen=null,list=[],temizle=[];dialog.setAttribute('aria-label','Görsel kitaplığından seç');dialog.append(el('div',{className:'dialog-head'},el('h2',{textContent:'Görsel seç'}),buton('Kapat',()=>dialog.close())),search,msg,body);document.body.append(dialog);
  const paint=()=>{const q=search.value.toLocaleLowerCase('tr-TR');temizle.forEach(fn=>fn());temizle=[];body.replaceChildren();const items=list.filter(x=>!x.arsiv&&`${x.ad} ${x.alt||''}`.toLocaleLowerCase('tr-TR').includes(q));msg.textContent=items.length?items.length+' görsel':'Eşleşen görsel yok. Görsel kitaplığından dosya yükleyebilirsiniz.';for(const x of items){const img=el('img',{alt:x.alt||x.ad,loading:'lazy'}),b=buton(x.ad,()=>{chosen=x;dialog.close();},'media-pick');b.prepend(img);body.append(b);temizle.push(gorselOnizleme(img,x.id));}};
  search.oninput=paint;dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dialog.close();}});
  const done=new Promise(resolve=>dialog.addEventListener('close',()=>{temizle.forEach(fn=>fn());dialog.remove();resolve(chosen);},{once:true}));dialog.showModal();try{list=await medyaListesi();paint();}catch(e){msg.textContent='Kitaplık okunamadı: '+e.message;}return done;
}
addEventListener('pagehide',()=>{for(const p of urls.values())p.then(u=>URL.revokeObjectURL(u)).catch(()=>{});urls.clear();});
