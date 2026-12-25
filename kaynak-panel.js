import {ciz,yukle} from '/kaynak.js?v=panel2';
const $=id=>document.getElementById(id);let basladi=false,sira=0,bekle;
export async function kaynakPanelBaslat(){
  if(basladi)return;basladi=true;const m=$('kp-msg');
  const hata=e=>{m.className='msg err';m.textContent=e.message||e.code;};
  const yenile=async(zorla=false)=>{const no=++sira;try{await ciz($('kp-liste'),{ara:$('kp-ara').value,silVar:true,duzenleVar:true,hata,yenile:zorla,gecerli:()=>no===sira});}catch(e){if(no===sira)hata(e);}};
  $('kp-ara').oninput=()=>{clearTimeout(bekle);bekle=setTimeout(()=>yenile(),180);};$('kp-yenile').onclick=()=>yenile(true);
  $('kaynak-form').onsubmit=async e=>{e.preventDefault();const f=$('kp-dosya').files[0];if(!f)return hata(new Error('Önce PDF veya resim seçin.'));$('kp-yukle').disabled=true;m.className='msg';try{await yukle(f,$('kp-ad').value.trim(),$('kp-aciklama').value.trim(),t=>m.textContent=t,$('kp-dil').value);$('kaynak-form').reset();m.textContent='Özel kaynak yüklendi. Yalnız üye ve yöneticiler erişebilir.';await yenile(true);}catch(e){hata(e);}finally{$('kp-yukle').disabled=false;}};
  await yenile(true);
}
