// İngilizce kitap: panelde sürüm yoksa gömülü özgün kitap ve PDF aynen kalır.
import {bilgiAl,pdfAl,sayfalariAl} from '/yayin.js?v=panel2';
let urls=[],pdfURL=null,panelVarMi=false;
try{
  const m=await bilgiAl('katalog-en');
  if(m){
    panelVarMi=true;urls=await sayfalariAl('katalog-en',m);pdfURL=URL.createObjectURL(await pdfAl('katalog-en',m));
    window.dispatchEvent(new CustomEvent('katalog:yayin',{detail:{urls,pdfURL,ad:m.ad}}));
  }
}catch(e){console.warn('Panel kataloğu alınamadı; özgün kitap korunuyor.',e.message);if(panelVarMi){const h=document.getElementById('hint');if(h)h.textContent='The published edition could not be loaded. The original book is shown; please reload when online.';}}
addEventListener('pagehide',()=>{urls.forEach(u=>URL.revokeObjectURL(u));if(pdfURL)URL.revokeObjectURL(pdfURL);});
