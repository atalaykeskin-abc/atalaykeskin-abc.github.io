import {authAl,dbAl,provider,rolAl} from '/yetki.js';
import {onAuthStateChanged,signInWithPopup} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {doc,getDoc,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
import {SURUM,BOLUMLER,kaydiOku,planla,kaydiGuncelle} from '/portfoy-gecis-core.mjs?v=20261226-publish5';
const $=id=>document.getElementById(id), auth=authAl();
let epoch=0,okuma=0,user=null,raw=null,kaynak=null,indirildi=false,busy=false;
const mesaj=x=>{$('durum').textContent=x;};
function secimler(alan){return [...document.querySelectorAll(`input[data-${alan}]:checked`)].map(x=>x.dataset[alan]);}
function plan(){return planla(raw,$('dil').value,secimler('bolum'),secimler('seo'));}
function izin(e,uid){if(e!==epoch || !user || user.uid!==uid || auth.currentUser?.uid!==uid)throw Error('Yönetici oturumu değişti; işlem durduruldu.');}
function kilit(){
 const hazir=!!user && raw!==null && !!kaynak && !busy;
 for(const el of document.querySelectorAll('#arac input,#arac select,#arac button')) el.disabled=!hazir;
 $('dil').disabled=!user||busy; $('oku').disabled=!user||busy; $('yedek').disabled=!hazir;
 $('yedek-onay').disabled=!hazir||!indirildi;
 let p;try{p=hazir?plan():null;}catch(e){mesaj(e.message);}
 $('plan-ozeti').textContent=p?`${$('dil').value.toUpperCase()}: ${p.degisimler.length} mevcut panel kaydı kaldırılacak; diğer alanlar korunacak.`:'';
 $('uygula').disabled=!hazir||!p?.degisimler.length||!indirildi||!$('yedek-onay').checked||!$('inceledim').checked;
}
function onaySifirla(){indirildi=false;$('yedek-onay').checked=false;$('inceledim').checked=false;}
function temizle(){raw=null;kaynak=null;onaySifirla();$('bolumler').replaceChildren();$('pdfler').replaceChildren();$('seo-onizleme').textContent='';$('kayit-ozeti').textContent='';}
function karsilastir(){
 const v=kaydiOku(raw),h=$('dil').value==='tr'?v:v.diller?.en||{};
 $('bolumler').replaceChildren();
 for(const [id,ad] of Object.entries(BOLUMLER)){
  const card=document.createElement('div');card.className='card';
  const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.dataset.bolum=id;
  label.append(input,document.createTextNode(`${ad} · güncel dosya varsayılanına geç`));card.append(label);
  for(const [baslik,metin] of [['Mevcut panel kaydı',h.html?.[id]??'(Panel kaydı yok; zaten dosya içeriği kullanılıyor.)'],['Yeni dosya içeriği',kaynak.getElementById(id)?.innerHTML??'(Bölüm bulunamadı.)']]){
   const det=document.createElement('details'),sum=document.createElement('summary'),pre=document.createElement('pre');sum.textContent=baslik;pre.textContent=metin;det.append(sum,pre);card.append(det);
  }
  $('bolumler').append(card);
 }
 $('seo-onizleme').textContent=JSON.stringify({panel:{baslik:h.ayar?.baslik??null,aciklama:h.ayar?.aciklama??null},dosya:{baslik:kaynak.title,aciklama:kaynak.querySelector('meta[name="description"]')?.content??null}},null,2);
 for(const x of document.querySelectorAll('input[data-seo]'))x.checked=false;
 $('sonuc-link').href=($('dil').value==='tr'?'/':'/en/')+'?portfoy='+SURUM;
}
async function pdfDurum(e,n,uid){
 const ids=['cv','ozgecmis-tr','katalog','cv-en','ozgecmis-en','katalog-en'];
 const rows=await Promise.all(ids.map(async id=>{
  try{const s=await getDoc(doc(dbAl(),'yayin',id));return [id,s.exists()?'Panel PDF kaydı var; açıp karşılaştırın.':'Panel PDF kaydı yok; sunucu varsayılanı kullanılır.'];}
  catch{return [id,'Durum okunamadı; belge yönetiminden ayrıca kontrol edin.'];}
 }));
 if(e!==epoch||n!==okuma||user?.uid!==uid)return;
 $('pdfler').replaceChildren();for(const [id,status] of rows){const p=document.createElement('p'),a=document.createElement('a');a.href='/belge.html?tur='+encodeURIComponent(id);a.target='_blank';a.rel='noopener';a.textContent=id+' ↗';p.append(a,document.createTextNode(' — '+status));$('pdfler').append(p);}
}
async function oku(){
 if(!user||busy)return; const e=epoch,n=++okuma,uid=user.uid,dil=$('dil').value;
 temizle();kilit();mesaj('Yayımlanmış JSON ve güncel kaynak dosya okunuyor; henüz yazma yok.');
 try{
  const [snap,response]=await Promise.all([getDoc(doc(dbAl(),'yayin','site')),fetch((dil==='tr'?'/':'/en/')+'?portfoy-kaynak='+SURUM+'&t='+Date.now(),{cache:'no-store',credentials:'same-origin'})]);
  if(!response.ok)throw Error('Kaynak HTML okunamadı.');
  const html=await response.text();izin(e,uid);if(n!==okuma)return;
  const parsed=new DOMParser().parseFromString(html,'text/html');
  if(parsed.documentElement.dataset.portfolioVersion!==SURUM || Object.keys(BOLUMLER).some(id=>!parsed.getElementById(id)))throw Error('Güncel kaynak sürümü doğrulanamadı. Önce aşama 5 HTML/CSS dosyalarını sunucuya yükleyin.');
  if(!snap.exists())throw Error('Yayın site kaydı yok; kaldırılacak panel kaydı bulunmuyor. Yeni kayıt oluşturulmaz.');
  const metin=snap.data().json;planla(metin,dil);raw=metin;kaynak=parsed;karsilastir();
  const mevcut=kaydiOku(raw),alan=dil==='tr'?mevcut:mevcut.diller?.en||{};
  const ekler=Object.keys(alan.html||{}).filter(k=>!Object.hasOwn(BOLUMLER,k));
  $('kayit-ozeti').textContent=`Kaynak sürümü doğrulandı: ${SURUM}. Seçili dil: ${dil.toUpperCase()}. Veritabanına yazılmadı.`+(ekler.length?` Korunan ek bölüm/seçici anahtarları: ${ekler.join(', ')}. Bunlar görünümü ayrıca etkileyebilir.`:'')+(mevcut.ayar?.gizli?.length?' Gizli bölüm tercihleri korunuyor; görünürlük ayrıca kontrol edilmeli.':'');
  mesaj('Okuma tamamlandı. Önce JSON yedeğini indirin, sonra yalnız değiştirmek istediğiniz bölümleri seçin.');
  void pdfDurum(e,n,uid);
 }catch(err){if(e===epoch&&n===okuma){temizle();mesaj(err.message||'Okuma başarısız; yazma yapılmadı.');}}
 if(e===epoch&&n===okuma)kilit();
}
$('giris').onclick=async()=>{try{await signInWithPopup(auth,provider);}catch{mesaj('Giriş tamamlanamadı. Yönetici hesabıyla yeniden deneyin.');}};
$('oku').onclick=oku;$('dil').onchange=oku;
$('arac').addEventListener('change',ev=>{if(ev.target.matches('[data-bolum],[data-seo]'))$('inceledim').checked=false;kilit();});
$('yedek').onclick=()=>{
 if(!user||raw===null||busy)return;
 const url=URL.createObjectURL(new Blob([raw],{type:'application/json;charset=utf-8'})),a=document.createElement('a');
 a.href=url;a.download='atalay-site-yayin-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 indirildi=true;$('yedek-onay').checked=false;kilit();mesaj('Yedek indirme başlatıldı. Dosyanın cihazınızda açıldığını kontrol edip onaylayın.');
};
$('uygula').onclick=async()=>{
 kilit();if($('uygula').disabled)return;
 const p=plan(),e=epoch,uid=user.uid,beklenen=raw,dil=$('dil').value;
 if(!confirm(`${dil.toUpperCase()} dilinde ${p.degisimler.length} seçili panel kaydı kaldırılacak. Diğer dil ve PDF kayıtları korunacak. JSON yedeğini sakladınız mı?`))return;
 busy=true;kilit();mesaj('Seçili kayıtlar eşzamanlı değişiklik kontrolüyle güncelleniyor…');
 try{
  izin(e,uid);
  await runTransaction(dbAl(),tx=>kaydiGuncelle(tx,doc(dbAl(),'yayin','site'),beklenen,p.yeniJson,serverTimestamp(),()=>izin(e,uid)));
  izin(e,uid);
  raw=p.yeniJson;onaySifirla();karsilastir();
  // Yalnız başarılı yazma ve aynı oturum için bu tarayıcıdaki önbelleği güncelle.
  let cache='';try{localStorage.setItem('site',raw);}catch{cache=' Tarayıcı önbelleği yazılamadı; yeni sekmede yeniden yükleyin.';}
  mesaj(`${dil.toUpperCase()}: ${p.degisimler.length} seçili kayıt kaldırıldı. Diğer dil ve PDF kayıtları değiştirilmedi. Sayfayı yeni sekmede kontrol edin.`+cache);
 }catch(err){if(e===epoch){onaySifirla();raw=null;kaynak=null;mesaj((err.message||'İşlem doğrulanamadı.')+' Devam etmeden yeniden okuyun ve yeni yedek alın.');}}
 finally{busy=false;kilit();}
};
onAuthStateChanged(auth,async u=>{
 const e=++epoch;++okuma;user=null;temizle();$('arac').hidden=true;$('giris').hidden=false;kilit();
 if(!u){mesaj('Yalnız yönetici hesabı kullanabilir. Otomatik kayıt okuma veya yayın yapılmadı.');return;}
 mesaj('Yönetici yetkisi kontrol ediliyor…');const role=await rolAl(u);
 if(e!==epoch||auth.currentUser?.uid!==u.uid)return;
 if(role!=='admin'){mesaj('Bu hesap yönetici değil; site yayını okunmadı ve değiştirilmedi.');return;}
 user=u;$('arac').hidden=false;$('giris').hidden=true;await oku();
});
