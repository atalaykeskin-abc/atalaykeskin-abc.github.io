import {ciz,yukle} from '/kaynak.js?v=20261226-h04';
const $=id=>document.getElementById(id);let basladi=false,sira=0,bekle,owner=()=>false;
export function kaynakPanelTemizle(){owner=()=>false;basladi=false;sira++;clearTimeout(bekle);$('kp-liste')?.replaceChildren();$('kp-msg').textContent='';}
export async function kaynakPanelBaslat(gecerli=()=>false){
  if(!gecerli()||(basladi&&owner===gecerli))return;
  kaynakPanelTemizle();owner=gecerli;const valid=gecerli;basladi=true;const m=$('kp-msg');
  const hata=e=>{if(valid()){m.className='msg err';m.textContent=e.message||e.code;}};
  const yenile=async(zorla=false)=>{if(!valid())return;const no=++sira;try{await ciz($('kp-liste'),{ara:$('kp-ara').value,silVar:true,duzenleVar:true,hata,yenile:zorla,gecerli:()=>valid()&&no===sira});}catch(e){if(no===sira)hata(e);}};
  $('kp-ara').oninput=()=>{clearTimeout(bekle);bekle=setTimeout(()=>yenile(),180);};$('kp-yenile').onclick=()=>yenile(true);
  $('kp-yukle').disabled=false;
  $('kaynak-form').onsubmit=async e=>{
    e.preventDefault();if(!valid()||$('kp-yukle').disabled)return;
    const f=$('kp-dosya').files[0];if(!f)return hata(new Error('Önce PDF veya resim seçin.'));$('kp-yukle').disabled=true;m.className='msg';
    try{await yukle(f,$('kp-ad').value.trim(),$('kp-aciklama').value.trim(),t=>{if(valid())m.textContent=t;},$('kp-dil').value);if(!valid())return;$('kaynak-form').reset();m.textContent='Özel kaynak yüklendi. Yalnız üye ve yöneticiler erişebilir.';await yenile(true);}
    catch(e){hata(e);}finally{if(valid())$('kp-yukle').disabled=false;}
  };
  await yenile(true);
}
