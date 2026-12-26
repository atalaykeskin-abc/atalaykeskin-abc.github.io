// Saf veri dönüşümü: ağ, depolama veya otomatik yayın yan etkisi yoktur.
export const SURUM = '20261226-publish5';
export const BOLUMLER = Object.freeze({top:'Üst alan',hakkimda:'Hakkımda',uzmanlik:'Uzmanlık',projeler:'Projeler',yolculuk:'Kariyer',iletisim:'İletişim'});
const nesne = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const sahip = (x,k) => Object.prototype.hasOwnProperty.call(x,k);
export function kaydiOku(raw) {
  if(typeof raw !== 'string') throw Error('Site kaydının json alanı metin olmalı.');
  const v = JSON.parse(raw);
  if(!nesne(v)) throw Error('Site kaydı bir JSON nesnesi olmalı.');
  return v;
}
function hedef(v,dil) {
  if(!['tr','en'].includes(dil)) throw Error('Geçersiz dil.');
  if(dil==='tr') return v;
  if(v.diller===undefined) return null;
  if(!nesne(v.diller)) throw Error('Dil kayıtları geçersiz; işlem durduruldu.');
  if(v.diller.en===undefined) return null;
  if(!nesne(v.diller.en)) throw Error('İngilizce kayıt geçersiz; işlem durduruldu.');
  return v.diller.en;
}
function secimDogrula(xs, izin) {
  if(!Array.isArray(xs) || xs.some(k=>typeof k!=='string' || !izin.includes(k))) throw Error('İzin verilmeyen seçim.');
  return [...new Set(xs)];
}
export function planla(raw,dil,bolumler=[],seo=[]) {
  const yeni=kaydiOku(raw), h=hedef(yeni,dil), degisimler=[];
  const bs=secimDogrula(bolumler,Object.keys(BOLUMLER)), ss=secimDogrula(seo,['baslik','aciklama']);
  for(const [alan,keys] of [['html',bs],['ayar',ss]]) {
    if(!h || h[alan]===undefined) continue;
    if(!nesne(h[alan])) throw Error(`${alan} alanı geçersiz; işlem durduruldu.`);
    for(const k of keys) if(sahip(h[alan],k)) {
      if(typeof h[alan][k]!=='string') throw Error(`${alan}.${k} metin değil; işlem durduruldu.`);
      degisimler.push({alan,anahtar:k,once:h[alan][k]}); delete h[alan][k];
    }
  }
  return {yeniJson:degisimler.length?JSON.stringify(yeni):raw,degisimler};
}
// SDK bağımsız transaction gövdesi: eşzamanlı JSON değişirse yazmaz.
export async function kaydiGuncelle(tx,ref,beklenen,yeniJson,damga,izinKontrol) {
  kaydiOku(beklenen); kaydiOku(yeniJson); izinKontrol();
  const snap=await tx.get(ref); izinKontrol();
  if(!snap.exists() || snap.data().json!==beklenen) throw Error('Site kaydı başka oturumda değişti. Yeniden okuyun ve yeni yedek alın.');
  tx.update(ref,{json:yeniJson,updatedAt:damga});
}
