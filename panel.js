import {dbAl} from '/yetki.js';
import {doc,getDoc,getDocs,collection} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
import {bilgiAl} from '/yayin.js?v=panel2';
import {BELGELER} from '/belge-tanimlari.js?v=panel2';
import {medyaListesi,el} from '/medya.js?v=panel2';
import {listele} from '/kaynak.js?v=panel2';
let ticket=0;
export async function ozetiYenile(auth){
  const no=++ticket,root=document.getElementById('dashboard-stats'),summary=document.getElementById('bookmark-summary'),btn=document.getElementById('ozet-yenile');if(!root)return;btn.disabled=true;root.replaceChildren();
  const metric=(title,note)=>{const value=el('b',{textContent:'…'});root.append(el('div',{className:'kart'},el('span',{className:'metric-label',textContent:title}),value,el('span',{textContent:note})));return value;};
  const docs=metric('Belge merkezi','Panel sürümü / 6 belge alanı'),images=metric('Görsel kitaplığı','Aktif görsel'),resources=metric('Üye kaynakları','Özel PDF ve resim'),users=metric('Yetkili hesap','Üye ve yönetici');
  const tasks=[
    Promise.all(BELGELER.map(b=>bilgiAl(b.id))).then(v=>{if(no===ticket)docs.textContent=v.filter(Boolean).length+' / 6';}).catch(()=>docs.textContent='—'),
    medyaListesi().then(v=>{if(no===ticket)images.textContent=v.filter(x=>!x.arsiv).length;}).catch(()=>images.textContent='—'),
    listele(true).then(v=>{if(no===ticket)resources.textContent=v.length;}).catch(()=>resources.textContent='—'),
    getDocs(collection(dbAl(),'yetkiler')).then(s=>{if(no===ticket)users.textContent=s.docs.length;}).catch(()=>users.textContent='—')
  ];
  summary.replaceChildren(el('h3',{textContent:'En çok açtığınız siteler'}));
  tasks.push((async()=>{try{const api=(await getDoc(doc(dbAl(),'yayin','siteler_api'))).data()?.url;if(!api)throw new Error('Sitelerim bağlantınız ayarlandığında sık kullandığınız bağlantılar burada görünür.');const token=await auth.currentUser.getIdToken(),r=await fetch(api+'/?sayfa=1',{headers:{Authorization:'Bearer '+token}});if(!r.ok)throw new Error('Sitelerim özeti alınamadı.');const v=await r.json();if(no!==ticket)return;summary.append(el('p',{className:'muted',textContent:v.toplam+' kayıt · '+(v.kategoriler||[]).filter(k=>k.ad).length+' kategori'}));const en=(v.satirlar||[]).filter(s=>s.tik>0&&/^https?:\/\//i.test(s.url)).sort((a,b)=>b.tik-a.tik).slice(0,5);for(const s of en){const line=el('i');line.style.width=(s.tik/en[0].tik*100)+'%';summary.append(el('div',{className:'cubuk'},el('a',{href:s.url,textContent:s.ad,target:'_blank',rel:'noopener noreferrer'}),line,el('span',{textContent:s.tik})));}if(!en.length)summary.append(el('p',{textContent:'Henüz açılış kaydı yok. Sitelerim ekranından bağlantılarınızı kullanabilirsiniz.'}));}catch(e){if(no===ticket)summary.append(el('p',{className:'muted',textContent:e.message}));}})());
  await Promise.allSettled(tasks);if(no===ticket)btn.disabled=false;
}
