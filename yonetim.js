import {appAl,authAl,provider,rolAl,yetkiYeterli,ROL_ACIKLAMA,yetkiListesi,yetkiKaydet,yetkiSil,emailKey,rolOnbellekTemizle} from '/yetki.js';
import {signInWithPopup,onAuthStateChanged,signOut} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
const $=id=>document.getElementById(id),el=(tag,p={},...kids)=>{const n=Object.assign(document.createElement(tag),p);n.append(...kids);return n;};
appAl();const auth=authAl();let currentUser=null,role=null,generation=0,editor=null,viewTicket=0;
const ekranlar=['profil','site-icerik-ekrani','belgeler-ekrani','medya-ekrani','kaynak-ekrani','yetki-ekrani','siteler-ekrani','google-takvim'];
const goster=id=>['durum','giris','yetkisiz','icerik'].forEach(k=>$(k).hidden=k!==id);
const hata=(id,e)=>{$(id).className='msg err';$(id).textContent=e.message||e.code||'İşlem tamamlanamadı.';};
async function ekranSec(id,focus=true){
  if(role!=='admin')return;if(!ekranlar.includes(id))id='profil';const ticket=++viewTicket;
  document.querySelectorAll('[data-admin-view]').forEach(n=>n.hidden=n.id!==id);
  document.querySelectorAll('[data-admin-screen]').forEach(n=>{const on=n.dataset.adminScreen===id;n.classList.toggle('on',on);if(on)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current');});
  try{history.replaceState(null,'','#'+id);}catch{}
  const state=generation;
  try{
    if(id==='site-icerik-ekrani'){editor=await import('/editor.js?v=20261226-palet7');if(state===generation&&role==='admin')await editor.editorBaslat();}
    else if(id==='belgeler-ekrani'||id==='medya-ekrani'){const m=await import('/medya-panel.js?v=panel2');if(state===generation&&role==='admin')await m.medyaPanelBaslat();}
    else if(id==='kaynak-ekrani'){const m=await import('/kaynak-panel.js?v=panel2');if(state===generation&&role==='admin')await m.kaynakPanelBaslat();}
    else if(id==='yetki-ekrani')await listeyiYukle();
    else if(id==='siteler-ekrani'){const m=await import('/siteler.js');if(state===generation&&role==='admin')await m.sitelerBaslat(auth);}
    else if(id==='profil'){const m=await import('/panel.js?v=panel2');if(state===generation&&role==='admin')await m.ozetiYenile(auth);}
    else if(id==='google-takvim'){const frame=$('takvim-frame');if(!frame.getAttribute('src'))frame.src=frame.dataset.src;}
  }catch(e){const section=$(id);let m=section.querySelector('.view-error');if(!m){m=el('p',{className:'msg err view-error',role:'status'});section.append(m);}m.textContent='Bu alan yüklenemedi: '+(e.message||e.code)+'. Sayfayı yenileyip tekrar deneyin.';}
  if(focus&&ticket===viewTicket&&state===generation){const h=$(id).querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}window.scrollTo({top:0,behavior:'auto'});}
}
document.querySelectorAll('[data-admin-screen]').forEach(b=>b.onclick=()=>ekranSec(b.dataset.adminScreen));
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>ekranSec(b.dataset.go));
document.querySelectorAll('[data-edit-lang]').forEach(b=>b.onclick=async()=>{await ekranSec('site-icerik-ekrani');editor?.editorDiliSec(b.dataset.editLang);});
document.querySelectorAll('[data-edit-theme]').forEach(b=>b.onclick=async()=>{await ekranSec('site-icerik-ekrani');editor?.editorTemaSec();});
$('girisBtn').onclick=async()=>{$('girisBtn').disabled=true;try{await signInWithPopup(auth,provider);}catch(e){if(e.code!=='auth/popup-closed-by-user')hata('giris-msg',new Error('Giriş tamamlanamadı. Açılır pencere ve bağlantı izinlerini kontrol edin.'));}finally{$('girisBtn').disabled=false;}};
async function cikis(){if(editor?.editorKirliMi()&&!confirm('Yayınlanmamış taslaklarınız var. Çıkış yaparsanız kaybolur. Devam edilsin mi?'))return;try{await signOut(auth);editor?.editorKirliTemizle();location.reload();}catch(e){alert('Çıkış tamamlanamadı. '+(e.message||e.code));}}
$('cikisBtn1').onclick=$('cikisBtn2').onclick=cikis;
async function listeyiYukle(){
  const state=generation,tbody=$('listeGovde');tbody.replaceChildren(el('tr',{},el('td',{colSpan:4,textContent:'Yetkiler yükleniyor…'})));
  try{const list=await yetkiListesi();if(state!==generation||role!=='admin')return;tbody.replaceChildren();for(const row of list){
    const self=currentUser&&emailKey(currentUser.email)===row.id,roleName=ROL_ACIKLAMA[row.role]||'Bilinmeyen',actions=el('td'),tr=el('tr',{},el('td',{textContent:row.email}),el('td',{},el('span',{className:'badge '+(['admin','uye','misafir'].includes(row.role)?row.role:'misafir'),textContent:roleName})),el('td',{textContent:row.not||'—'}),actions);
    const edit=el('button',{type:'button',className:'btn btn-secondary',textContent:'Düzenle',onclick:()=>{$('f-email').value=row.email;$('f-role').value=row.role||'uye';$('f-not').value=row.not||'';$('f-email').focus();}});actions.append(edit);
    if(!self)actions.append(el('button',{type:'button',className:'btn btn-danger',textContent:'Sil',onclick:async e=>{if(!confirm(row.email+' yetki kaydı silinsin mi?'))return;const b=e.currentTarget;b.disabled=true;try{await yetkiSil(row.email);await listeyiYukle();$('formMsg').textContent='Yetki kaldırıldı.';}catch(x){hata('formMsg',x);}finally{b.disabled=false;}}}));else actions.append(el('small',{textContent:' Siz'}));tbody.append(tr);
  }if(!list.length)tbody.append(el('tr',{},el('td',{colSpan:4,textContent:'Yetki kaydı bulunamadı.'})));}
  catch(e){tbody.replaceChildren(el('tr',{},el('td',{colSpan:4,textContent:'Yetkiler okunamadı: '+(e.code||e.message)})));}
}
$('yetki-form').onsubmit=async e=>{e.preventDefault();if(role!=='admin')return;const email=$('f-email').value.trim(),rol=$('f-role').value;$('kaydetBtn').disabled=true;try{
  if(emailKey(email)===emailKey(currentUser?.email)&&rol!=='admin')throw new Error('Kendi yönetici rolünüzü düşüremezsiniz.');
  await yetkiKaydet({email,role:rol,not:$('f-not').value.trim()});$('formMsg').className='msg';$('formMsg').textContent='Kullanıcı yetkisi kaydedildi.';$('yetki-form').reset();rolOnbellekTemizle();await listeyiYukle();
}catch(x){hata('formMsg',x);}finally{$('kaydetBtn').disabled=false;}};
$('yetki-yenile').onclick=listeyiYukle;
$('ozet-yenile').onclick=async()=>{const m=await import('/panel.js?v=panel2');await m.ozetiYenile(auth);};
addEventListener('hashchange',()=>ekranSec(location.hash.slice(1),false));
onAuthStateChanged(auth,async user=>{
  const ticket=++generation;currentUser=user;role=null;window.panelReady=true;$('baglanti-hata').hidden=true;
  document.querySelectorAll('dialog').forEach(d=>d.close());
  if(!user){goster('giris');$('listeGovde').replaceChildren();return;}goster('durum');
  const r=await rolAl(user);if(ticket!==generation)return;
  if(!yetkiYeterli(r,'admin')){$('yz-mail').textContent=user.email;goster('yetkisiz');return;}
  role=r;$('rolTag').textContent=ROL_ACIKLAMA[r];$('v-ad').textContent=user.displayName||'—';$('v-mail').textContent=user.email;$('v-zaman').textContent=new Date(user.metadata.lastSignInTime).toLocaleString('tr-TR');goster('icerik');await ekranSec(location.hash.slice(1)||'profil',false);
});
