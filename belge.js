import {bilgiAl,pdfAl} from '/yayin.js?v=panel2';
import {belgeTanim} from '/belge-tanimlari.js?v=panel2';
const $=id=>document.getElementById(id),b=belgeTanim(new URLSearchParams(location.search).get('tur'));let url=null;
if(!b){$('baslik').textContent='Belge bulunamadı';$('mesaj').textContent='Geçersiz belge adresi.';}
else{
  const en=b.dil==='en';document.documentElement.lang=b.dil;document.title=b.ad+' • Atalay Keskin';$('baslik').textContent=b.ad;$('geri').href=en?'/en/':'/';$('geri').textContent=en?'Homepage':'Ana sayfa';$('indir').textContent=en?'Download PDF':'PDF indir';$('mesaj').textContent=en?'Loading the published PDF…':'Yayındaki PDF yükleniyor…';
  let href=b.varsayilan,name=b.varsayilan.split('/').pop();
  try{const m=await bilgiAl(b.id);if(m){url=URL.createObjectURL(await pdfAl(b.id,m));href=url;name=m.ad||name;}}
  catch(e){$('hata').hidden=false;$('hata').textContent=en?'The panel edition could not be loaded; the original PDF is shown.':'Paneldeki sürüm alınamadı; özgün PDF gösteriliyor.';}
  $('indir').href=href;$('indir').download=name;$('indir').hidden=false;$('pdf').src=href+'#view=FitH';$('pdf').hidden=false;$('mesaj').textContent=en?'If the PDF does not display on your phone, use Download PDF.':'PDF telefonunuzda görünmezse PDF indir düğmesini kullanın.';
}
addEventListener('pagehide',()=>{if(url)URL.revokeObjectURL(url);});
