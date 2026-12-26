import { bilgiAl } from '/yayin.js?v=panel2';
import { BELGELER } from '/belge-tanimlari.js?v=20261226-quality4';
// Sadece bilinen varsayılan PDF bağlantılarını değiştirir. Özel URL'ler korunur.
export async function belgeBaglantilariniKur(gecerli=()=>true){
  const adaylar=BELGELER.filter(x=>!x.gorunum);
  await Promise.allSettled(adaylar.map(async b=>{
    const links=[...document.querySelectorAll('#top a[href],#hakkimda a[href]')].filter(a=>{try{const u=new URL(a.getAttribute('href'),location.href);return u.origin===location.origin&&u.pathname===b.varsayilan;}catch{return false;}});
    if(!gecerli()||!links.length||!await bilgiAl(b.id)||!gecerli())return;
    for(const a of links){if(!a.isConnected)continue;a.href='/belge.html?tur='+encodeURIComponent(b.id);a.type='text/html';a.target='_blank';a.rel='noopener noreferrer';a.removeAttribute('download');}
  }));
}
