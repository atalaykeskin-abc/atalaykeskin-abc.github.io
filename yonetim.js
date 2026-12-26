import {appAl,authAl,provider,rolAl,yetkiYeterli,ROL_ACIKLAMA,yetkiListesi,yetkiKaydet,yetkiSil,emailKey,rolOnbellekTemizle} from '/yetki.js';
import {signInWithPopup,onAuthStateChanged,signOut} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {kaynakTemizle} from '/kaynak.js?v=20261226-h04';
const $=id=>document.getElementById(id),el=(tag,p={},...kids)=>{const n=Object.assign(document.createElement(tag),p);n.append(...kids);return n;};
appAl();const auth=authAl();let currentUser=null,role=null,generation=0,editor=null,viewTicket=0,izin=()=>false,logoutBusy=false;
const modules={};
const ekranlar=['profil','kariyer-envanteri','mesleki-kayit','kariyer-studyo','belge-turet','yayin-kontrol','site-icerik-ekrani','belgeler-ekrani','medya-ekrani','kaynak-ekrani','yetki-ekrani','siteler-ekrani','google-takvim'];
const goster=id=>['durum','giris','yetkisiz','icerik'].forEach(k=>$(k).hidden=k!==id);
const hata=(id,e)=>{$(id).className='msg err';$(id).textContent=e.message||e.code||'İşlem tamamlanamadı.';};
async function ekranSec(id,focus=true){
  const valid=izin;if(!valid())return;if(!ekranlar.includes(id))id='profil';const ticket=++viewTicket;
  document.querySelectorAll('[data-admin-view]').forEach(n=>n.hidden=n.id!==id);
  document.querySelectorAll('[data-admin-screen]').forEach(n=>{const on=n.dataset.adminScreen===id;n.classList.toggle('on',on);if(on)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current');});
  try{history.replaceState(null,'','#'+id);}catch{}
  const current=()=>valid()&&ticket===viewTicket;
  try{
    if(id==='kariyer-envanteri'){const m=await import('/career-inventory.js?v=20261226-inventory1');if(current()){modules.inventory=m;await m.careerInventoryBaslat(valid);}}
    else if(id==='mesleki-kayit'){const m=await import('/professional-record.js?v=20261226-record2');if(current()){modules.professional=m;await m.professionalRecordBaslat(valid);}}
    else if(id==='kariyer-studyo'){const m=await import('/career-studio.js?v=20261226-studio3');if(current()){modules.studio=m;await m.careerStudioBaslat(valid);}}
    else if(id==='belge-turet'){const m=await import('/document-derive.js?v=20261226-doc5');if(current()){modules.documents=m;await m.documentDeriveBaslat(valid);}}
    else if(id==='yayin-kontrol'){const m=await import('/release-control.js?v=20261226-release6');if(current()){modules.release=m;await m.releaseControlBaslat(valid);}}
    else if(id==='site-icerik-ekrani'){const m=await import('/editor.js?v=20261226-studio1');if(current()){editor=m;await editor.editorBaslat(valid);}}
    else if(id==='belgeler-ekrani'||id==='medya-ekrani'){const m=await import('/medya-panel.js?v=20261226-h04');if(current()){modules.media=m;await m.medyaPanelBaslat(valid);}}
    else if(id==='kaynak-ekrani'){const m=await import('/kaynak-panel.js?v=20261226-h04');if(current()){modules.resources=m;await m.kaynakPanelBaslat(valid);}}
    else if(id==='yetki-ekrani')await listeyiYukle();
    else if(id==='siteler-ekrani'){const m=await import('/siteler.js?v=20261226-h04');if(current()){modules.bookmarks=m;await m.sitelerBaslat(auth,valid);}}
    else if(id==='profil'){const m=await import('/panel.js?v=20261226-h04');if(current()){modules.dashboard=m;await m.ozetiYenile(auth,valid);}}
    else if(id==='google-takvim'){const frame=$('takvim-frame');if(!frame.getAttribute('src'))frame.src=frame.dataset.src;}
  }catch(e){if(!current())return;const section=$(id);let m=section.querySelector('.view-error');if(!m){m=el('p',{className:'msg err view-error',role:'status'});section.append(m);}m.textContent='Bu alan yüklenemedi: '+(e.message||e.code)+'. Sayfayı yenileyip tekrar deneyin.';}
  if(focus&&current()){const h=$(id).querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}window.scrollTo({top:0,behavior:'auto'});}
}
document.querySelectorAll('[data-admin-screen]').forEach(b=>b.onclick=()=>ekranSec(b.dataset.adminScreen));
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>ekranSec(b.dataset.go));
document.querySelectorAll('[data-edit-lang]').forEach(b=>b.onclick=async()=>{const valid=izin;await ekranSec('site-icerik-ekrani');if(valid())editor?.editorDiliSec(b.dataset.editLang);});
document.querySelectorAll('[data-edit-theme]').forEach(b=>b.onclick=async()=>{const valid=izin;await ekranSec('site-icerik-ekrani');if(valid())editor?.editorTemaSec();});
$('girisBtn').onclick=async()=>{const b=$('girisBtn');if(b.disabled)return;b.disabled=true;try{await signInWithPopup(auth,provider);}catch(e){if(e.code!=='auth/popup-closed-by-user')hata('giris-msg',new Error('Giriş tamamlanamadı. Açılır pencere ve bağlantı izinlerini kontrol edin.'));}finally{b.disabled=false;}};
async function cikis(){
  if(logoutBusy)return;if((editor?.editorKirliMi()||modules.studio?.careerStudioKirliMi())&&!confirm('Yayınlanmamış taslaklarınız var. Çıkış yaparsanız kaybolur. Devam edilsin mi?'))return;
  logoutBusy=true;const state=generation;
  try{await signOut(auth);}catch(e){if(state===generation)hata('panel-feedback',new Error('Çıkış tamamlanamadı. '+(e.message||e.code)));}finally{logoutBusy=false;}
}
$('cikisBtn1').onclick=$('cikisBtn2').onclick=cikis;
async function listeyiYukle(){
  const valid=izin;if(!valid())return;const tbody=$('listeGovde');tbody.replaceChildren(el('tr',{},el('td',{colSpan:4,textContent:'Yetkiler yükleniyor…'})));
  try{const list=await yetkiListesi();if(!valid())return;tbody.replaceChildren();for(const row of list){
    const self=currentUser&&emailKey(currentUser.email)===row.id,roleName=ROL_ACIKLAMA[row.role]||'Bilinmeyen',actions=el('td'),tr=el('tr',{},el('td',{textContent:row.email}),el('td',{},el('span',{className:'badge '+(['admin','uye','misafir'].includes(row.role)?row.role:'misafir'),textContent:roleName})),el('td',{textContent:row.not||'—'}),actions);
    actions.append(el('button',{type:'button',className:'btn btn-secondary',textContent:'Düzenle',onclick:()=>{if(!valid())return;$('f-email').value=row.email;$('f-role').value=row.role||'uye';$('f-not').value=row.not||'';$('f-email').focus();}}));
    if(!self)actions.append(el('button',{type:'button',className:'btn btn-danger',textContent:'Sil',onclick:async e=>{if(!valid()||!confirm(row.email+' yetki kaydı silinsin mi?'))return;const b=e.currentTarget;b.disabled=true;try{await yetkiSil(row.email);if(valid()){await listeyiYukle();$('formMsg').textContent='Yetki kaldırıldı.';}}catch(x){if(valid())hata('formMsg',x);}finally{if(valid())b.disabled=false;}}}));else actions.append(el('small',{textContent:' Siz'}));tbody.append(tr);
  }if(!list.length)tbody.append(el('tr',{},el('td',{colSpan:4,textContent:'Yetki kaydı bulunamadı.'})));}
  catch(e){if(valid())tbody.replaceChildren(el('tr',{},el('td',{colSpan:4,textContent:'Yetkiler okunamadı: '+(e.code||e.message)})));}
}
$('yetki-form').onsubmit=async e=>{
  e.preventDefault();const valid=izin,b=$('kaydetBtn');if(!valid()||b.disabled)return;
  const email=$('f-email').value.trim(),rol=$('f-role').value;b.disabled=true;
  try{if(emailKey(email)===emailKey(currentUser?.email)&&rol!=='admin')throw new Error('Kendi yönetici rolünüzü düşüremezsiniz.');
    await yetkiKaydet({email,role:rol,not:$('f-not').value.trim()});if(!valid())return;
    $('formMsg').className='msg';$('formMsg').textContent='Kullanıcı yetkisi kaydedildi.';$('yetki-form').reset();rolOnbellekTemizle();await listeyiYukle();
  }catch(x){if(valid())hata('formMsg',x);}finally{if(valid())b.disabled=false;}
};
$('yetki-yenile').onclick=listeyiYukle;
$('ozet-yenile').onclick=async()=>{const valid=izin;if(!valid())return;const m=await import('/panel.js?v=20261226-h04');if(valid())await m.ozetiYenile(auth,valid);};
addEventListener('hashchange',()=>ekranSec(location.hash.slice(1),false));
onAuthStateChanged(auth,async user=>{
  const ticket=++generation;rolOnbellekTemizle();viewTicket++;izin=()=>false;currentUser=user;role=null;window.panelReady=!user;$('baglanti-hata').hidden=true;
  modules.release?.releaseControlTemizle();modules.documents?.documentDeriveTemizle();modules.studio?.careerStudioTemizle();modules.professional?.professionalRecordTemizle();modules.inventory?.careerInventoryTemizle();editor?.editorTemizle();modules.media?.medyaPanelTemizle();modules.resources?.kaynakPanelTemizle();modules.bookmarks?.sitelerTemizle();modules.dashboard?.ozetiTemizle();kaynakTemizle();
  document.querySelectorAll('dialog').forEach(d=>d.close());$('takvim-frame').removeAttribute('src');
  for(const id of ['listeGovde','dashboard-stats','bookmark-summary'])$(id).replaceChildren();
  for(const id of ['v-ad','v-mail','v-zaman','rolTag'])$(id).textContent='—';
  for(const id of ['yz-mail','panel-feedback','formMsg'])$(id).textContent='';
  for(const id of ['yetki-form','medya-form','kaynak-form'])$(id).reset();$('kaydetBtn').disabled=false;$('ozet-yenile').disabled=false;
  if(!user){goster('giris');return;}goster('durum');let r;
  try{r=await rolAl(user);}catch{if(ticket===generation){window.panelReady=true;$('baglanti-hata').hidden=false;}return;}
  if(ticket!==generation||(user.uid||user.email)!==(auth.currentUser?.uid||auth.currentUser?.email))return;
  window.panelReady=true;$('baglanti-hata').hidden=true;
  if(!yetkiYeterli(r,'admin')){$('yz-mail').textContent=user.email;goster('yetkisiz');return;}
  role=r;izin=()=>ticket===generation&&role==='admin'&&(user.uid||user.email)===(auth.currentUser?.uid||auth.currentUser?.email);
  $('rolTag').textContent=ROL_ACIKLAMA[r];$('v-ad').textContent=user.displayName||'—';$('v-mail').textContent=user.email;$('v-zaman').textContent=new Date(user.metadata.lastSignInTime).toLocaleString('tr-TR');goster('icerik');await ekranSec(location.hash.slice(1)||'profil',false);
});
