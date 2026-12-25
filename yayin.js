// Kamuya açık belgeler/görseller: yayin/{id} + parcalar. Yazma yetkisi Firestore'da admin ile sınırlıdır.
import { dbAl } from '/yetki.js';
import { doc,getDoc,setDoc,deleteDoc,serverTimestamp,Bytes,runTransaction } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
const PARCA=900000,EN_COK_SAYFA=40;
export const EN_BUYUK_MB=10;
const PDFJS='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/';
const EK='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/';
const BELGE_IDLERI=new Set(['cv','katalog','cv-en','katalog-en','ozgecmis-tr','ozgecmis-en']);
const ust=tur=>doc(dbAl(),'yayin',tur);
const alt=(tur,ad)=>doc(dbAl(),'yayin',tur,'parcalar',ad);
const surum=()=>Date.now()+'_'+crypto.randomUUID();
const idler=m=>[...Array.from({length:m.parca||0},(_,i)=>`${m.surum}_p${i}`),...Array.from({length:m.sayfa||0},(_,i)=>`${m.surum}_s${i}`)];
const sil=(tur,liste)=>Promise.allSettled(liste.map(ad=>deleteDoc(alt(tur,ad))));
export async function bilgiAl(tur){const s=await getDoc(ust(tur));return s.exists()?s.data():null;}
async function parcaAl(tur,ad){const s=await getDoc(alt(tur,ad));if(!s.exists())throw new Error('Eksik dosya parçası: '+ad);return s.data().v.toUint8Array();}
export async function dosyaAl(tur,m){
  if(!m||!Number.isInteger(m.parca)||m.parca<1||m.parca>12)throw new Error('Geçersiz dosya bilgisi.');
  const p=await Promise.all(Array.from({length:m.parca},(_,i)=>parcaAl(tur,`${m.surum}_p${i}`)));
  return new Blob(p,{type:m.mime||'application/pdf'});
}
export async function pdfAl(tur,m){return dosyaAl(tur,m);}
export async function sayfalariAl(tur,m){
  if(!Number.isInteger(m.sayfa)||m.sayfa<1||m.sayfa>EN_COK_SAYFA)throw new Error('Geçersiz katalog sayfa sayısı.');
  const p=await Promise.all(Array.from({length:m.sayfa},(_,i)=>parcaAl(tur,`${m.surum}_s${i}`)));
  return p.map(v=>URL.createObjectURL(new Blob([v],{type:'image/jpeg'})));
}
async function yayinla(tur,eski,yeni){
  await runTransaction(dbAl(),async tx=>{
    const s=await tx.get(ust(tur));
    if((s.exists()?s.data().surum:null)!==(eski?.surum??null))throw new Error('Bu dosya başka bir oturumda değişti. Yeni sürümün üzerine yazılmadı; listeyi yenileyin.');
    yeni?tx.set(ust(tur),{...yeni,updatedAt:serverTimestamp()}):tx.delete(ust(tur));
  });
}
// Her iki dilde katalog sayfaları hazırlanır; PDF baytları değiştirilmez.
async function resimlereCevir(veri,durum){
  const pdfjs=await import(PDFJS+'pdf.min.mjs');pdfjs.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.mjs';
  const pdf=await pdfjs.getDocument({data:veri,cMapUrl:EK+'cmaps/',cMapPacked:true,standardFontDataUrl:EK+'standard_fonts/'}).promise;
  try{
    if(pdf.numPages>EN_COK_SAYFA)throw new Error(`Katalog en fazla ${EN_COK_SAYFA} sayfa olabilir.`);
    const resimler=[];
    for(let i=1;i<=pdf.numPages;i++){
      durum(`Sayfa resmi hazırlanıyor: ${i} / ${pdf.numPages}`);
      const sayfa=await pdf.getPage(i),ham=sayfa.getViewport({scale:1}),vp=sayfa.getViewport({scale:Math.min(1200/ham.width,1500/ham.height)});
      const ic=Object.assign(document.createElement('canvas'),{width:Math.round(vp.width),height:Math.round(vp.height)});
      await sayfa.render({canvasContext:ic.getContext('2d'),viewport:vp}).promise;
      const c=Object.assign(document.createElement('canvas'),{width:1200,height:1500}),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1200,1500);g.drawImage(ic,(1200-ic.width)/2,(1500-ic.height)/2);
      let q=.9,blob;do{blob=await new Promise(r=>c.toBlob(r,'image/jpeg',q));q-=.1;}while(blob.size>PARCA&&q>.3);
      if(blob.size>PARCA)throw new Error(`${i}. sayfa resmi çok büyük.`);
      resimler.push(new Uint8Array(await blob.arrayBuffer()));sayfa.cleanup();
    }
    return resimler;
  }finally{await pdf.destroy();}
}
export async function yukle(tur,dosya,durum=()=>{}){
  if(!BELGE_IDLERI.has(tur))throw new Error('Geçersiz belge alanı.');
  if(!dosya.size||dosya.size>EN_BUYUK_MB*1024*1024)throw new Error(`PDF en fazla ${EN_BUYUK_MB} MB olabilir.`);
  const veri=new Uint8Array(await dosya.arrayBuffer());
  if(String.fromCharCode(...veri.slice(0,5))!=='%PDF-')throw new Error('Seçilen dosya PDF değil.');
  const eski=await bilgiAl(tur);
  const resimler=['katalog','katalog-en'].includes(tur)?await resimlereCevir(veri.slice(),durum):[];
  const yeni={surum:surum(),parca:Math.ceil(veri.length/PARCA),sayfa:resimler.length,ad:dosya.name.slice(0,200),mime:'application/pdf',boyut:dosya.size};
  const icerik=[...Array.from({length:yeni.parca},(_,i)=>veri.slice(i*PARCA,(i+1)*PARCA)),...resimler],adlar=idler(yeni);
  try{
    for(let i=0;i<adlar.length;i++){durum(`Yükleniyor: ${i+1} / ${adlar.length}`);await setDoc(alt(tur,adlar[i]),{v:Bytes.fromUint8Array(icerik[i])});}
    await yayinla(tur,eski,yeni);
  }catch(e){await sil(tur,adlar);throw e;}
  if(eski)await sil(tur,idler(eski));return yeni;
}
export async function kaldir(tur){
  if(!BELGE_IDLERI.has(tur))throw new Error('Geçersiz belge alanı.');
  const eski=await bilgiAl(tur);if(!eski)return;await yayinla(tur,eski,null);await sil(tur,idler(eski));
}
// Şeffaflık korunur. Özel üye dosyaları bu kamuya açık kitaplığa konmaz.
export async function gorselYukle(dosya,durum=()=>{}){
  if(!['image/png','image/jpeg','image/webp'].includes(dosya.type))throw new Error('PNG, JPEG veya WebP seçin. SVG kabul edilmez.');
  if(!dosya.size||dosya.size>10*1024*1024)throw new Error('Resim en fazla 10 MB olabilir.');
  durum('Görsel hazırlanıyor…');const b=await createImageBitmap(dosya);let blob,c;
  try{
    if(b.width*b.height>40000000)throw new Error('Görsel en fazla 40 megapiksel olabilir.');
    let oran=Math.min(1,1600/Math.max(b.width,b.height));
    for(let i=0;i<5;i++){
      c=Object.assign(document.createElement('canvas'),{width:Math.max(1,Math.round(b.width*oran)),height:Math.max(1,Math.round(b.height*oran))});c.getContext('2d').drawImage(b,0,0,c.width,c.height);
      blob=await new Promise(r=>c.toBlob(r,'image/webp',.88));if(blob&&blob.size<=800000)break;oran*=.7;
    }
    if(!blob||blob.size>800000)throw new Error('Görsel küçültülemedi; daha küçük bir dosya seçin.');
  }finally{b.close();}
  const tur='gorsel-'+crypto.randomUUID(),yeni={surum:surum(),parca:1,sayfa:0,ad:dosya.name.slice(0,200),mime:blob.type,boyut:blob.size,genislik:c.width,yukseklik:c.height};
  try{durum('Görsel yükleniyor…');await setDoc(alt(tur,`${yeni.surum}_p0`),{v:Bytes.fromUint8Array(new Uint8Array(await blob.arrayBuffer()))});await yayinla(tur,null,yeni);}
  catch(e){await sil(tur,idler(yeni));throw e;}return{id:tur,...yeni};
}
