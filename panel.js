import {dbAl} from '/yetki.js';
import {doc,getDoc,getDocs,collection} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
import {bilgiAl} from '/yayin.js?v=panel2';
import {BELGELER} from '/belge-tanimlari.js?v=panel2';
import {medyaListesi,el} from '/medya.js?v=panel2';
import {listele} from '/kaynak.js?v=20261226-h04';
let ticket=0;
export function ozetiTemizle(){ticket++;}
export async function ozetiYenile(auth,gecerli=()=>false){
  if(!gecerli())return;
  const no=++ticket,root=document.getElementById('dashboard-stats'),summary=document.getElementById('bookmark-summary'),btn=document.getElementById('ozet-yenile');
  if(!root)return;
  const current=()=>no===ticket&&gecerli();
  btn.disabled=true;root.setAttribute('aria-busy','true');root.replaceChildren();
  const metric=(title,note)=>{const value=el('b',{textContent:'…'});root.append(el('div',{className:'kart'},el('span',{className:'metric-label',textContent:title}),value,el('span',{textContent:note})));return value;};
  const docs=metric('Belge merkezi','Panel sürümü / 6 belge alanı'),images=metric('Görsel kitaplığı','Aktif görsel'),resources=metric('Üye kaynakları','Özel PDF ve resim'),users=metric('Yetkili hesap','Üye ve yönetici');
  const paint=(promise,node,format)=>promise.then(value=>{if(current())node.textContent=format(value);}).catch(()=>{if(current())node.textContent='—';});
  const tasks=[paint(Promise.all(BELGELER.map(b=>bilgiAl(b.id))),docs,v=>v.filter(Boolean).length+' / 6'),paint(medyaListesi(),images,v=>v.filter(x=>!x.arsiv).length),paint(listele(true),resources,v=>v.length),paint(getDocs(collection(dbAl(),'yetkiler')),users,s=>s.docs.length)];
  summary.replaceChildren(el('h3',{textContent:'En çok açtığınız siteler'}));
  tasks.push((async()=>{try{
    const api=(await getDoc(doc(dbAl(),'yayin','siteler_api'))).data()?.url;if(!current())return;
    if(!api)throw new Error('Sitelerim bağlantınız ayarlandığında sık kullandığınız bağlantılar burada görünür.');
    const user=auth.currentUser,token=await user.getIdToken();if(!current()||auth.currentUser!==user)return;
    const r=await fetch(api+'/?sayfa=1',{headers:{Authorization:'Bearer '+token}});if(!r.ok)throw new Error('Sitelerim özeti alınamadı.');
    const v=await r.json();if(!current())return;
    summary.append(el('p',{className:'muted',textContent:v.toplam+' kayıt · '+(v.kategoriler||[]).filter(k=>k.ad).length+' kategori'}));
    const top=(v.satirlar||[]).filter(s=>s.tik>0&&/^https?:\/\//i.test(s.url)).sort((a,b)=>b.tik-a.tik).slice(0,5);
    for(const s of top){const line=el('i');line.style.width=(s.tik/top[0].tik*100)+'%';summary.append(el('div',{className:'cubuk'},el('a',{href:s.url,textContent:s.ad,target:'_blank',rel:'noopener noreferrer'}),line,el('span',{textContent:s.tik})));}
    if(!top.length)summary.append(el('p',{textContent:'Henüz açılış kaydı yok. Sitelerim ekranından bağlantılarınızı kullanabilirsiniz.'}));
  }catch(e){if(current())summary.append(el('p',{className:'muted',textContent:e.message}));}})());
  await Promise.allSettled(tasks);if(current()){btn.disabled=false;root.removeAttribute('aria-busy');}
}
