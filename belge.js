import {belgeTanim} from '/belge-tanimlari.js?v=20261226-quality4';
const $=id=>document.getElementById(id);
const tur=document.documentElement.dataset.belge||new URLSearchParams(location.search).get('tur');
const b=belgeTanim(tur);let url=null;
function zamanli(promise,ms=8000){let timer;return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('publication-timeout')),ms);})]).finally(()=>clearTimeout(timer));}
if(!b){$('baslik').textContent='Belge bulunamadı / Document not found';$('mesaj').textContent='Geçersiz belge adresi. Aşağıdaki doğrudan bağlantıları kullanabilirsiniz. / Invalid document link; use the direct links below.';}
else{
  const en=b.dil==='en';document.documentElement.lang=b.dil;document.title=b.ad+' • Atalay Keskin';$('baslik').textContent=b.ad;
  $('geri').href=en?'/en/':'/';$('geri').textContent=en?'Homepage':'Ana sayfa';$('indir').textContent=en?'Download PDF':'PDF indir';
  const goster=(href,name,panel)=>{
    $('indir').href=href;$('indir').download=name;$('indir').hidden=false;
    $('pdf').title=b.ad+' — PDF';$('pdf').src=href+'#view=FitH';$('pdf').hidden=false;
    $('mesaj').textContent=en?'If the PDF does not display, use Download PDF.':'PDF görünmezse PDF indir düğmesini kullanın.';
    if($('dosya-kaynagi'))$('dosya-kaynagi').textContent=panel?(en?'Panel edition':'Panelde yayımlanan sürüm'):(en?'Default file':'Varsayılan dosya');
  };
  // Default files remain available before the optional publication service responds.
  goster(b.varsayilan,b.varsayilan.split('/').pop(),false);
  try{
    const yayin=await zamanli((async()=>{
      const {bilgiAl,pdfAl}=await import('/yayin.js?v=panel2');
      const m=await bilgiAl(b.id);if(!m)return null;
      return {blob:await pdfAl(b.id,m),name:m.ad};
    })());
    if(yayin){url=URL.createObjectURL(yayin.blob);goster(url,yayin.name||b.varsayilan.split('/').pop(),true);}
  }catch(e){$('hata').hidden=false;$('hata').textContent=en?'The panel edition could not be checked or loaded within 8 seconds. The default PDF remains available.':'Panel sürümü 8 saniye içinde kontrol edilemedi veya yüklenemedi. Varsayılan PDF kullanılabilir durumda.';}
}
addEventListener('pagehide',e=>{if(url&&!e.persisted)URL.revokeObjectURL(url);});
