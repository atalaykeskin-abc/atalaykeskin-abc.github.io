// "Genel Bakış": panel açılışındaki özet kartları
import { dbAl } from '/yetki.js';
import { doc, getDoc, getDocs, collection } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';

const yap = (tag, props = {}, ...alt) => { const e = Object.assign(document.createElement(tag), props); e.append(...alt); return e; };
const icerik = document.getElementById('icerik');
const dugme = document.getElementById('am-profil');
dugme.textContent = 'Genel Bakış';

const ozet = yap('div', { className: 'ozet' });
const liste = yap('div', { className: 'kart' });
document.getElementById('profil').prepend(ozet, liste);

async function yukle() {
  const kart = ad => { const b = yap('b', { textContent: '…' }); ozet.append(yap('div', { className: 'kart' }, b, yap('span', { textContent: ad }))); return b; };
  ozet.replaceChildren();
  const [site, kategori, kullanici] = ['Kayıtlı site', 'Kategori', 'Yetkili kullanıcı'].map(kart);
  liste.replaceChildren(yap('strong', { textContent: 'En çok açtığın siteler' }));

  getDocs(collection(dbAl(), 'yetkiler'))
    .then(s => kullanici.textContent = s.docs.length)
    .catch(() => kullanici.textContent = '—');

  try {
    const api = (await getDoc(doc(dbAl(), 'yayin', 'siteler_api'))).data()?.url;
    if (!api) throw new Error('Sitelerim bağlantısı henüz ayarlanmadı.');
    const r = await fetch(api + '/?sayfa=1', { headers: { Authorization: 'Bearer ' + await getAuth().currentUser.getIdToken() } });
    if (!r.ok) throw new Error('Sitelerim verisi alınamadı.');
    const v = await r.json();
    site.textContent = v.toplam;
    kategori.textContent = v.kategoriler ? v.kategoriler.filter(k => k.ad).length : '—';
    const en = v.satirlar.filter(s => s.tik > 0 && /^https?:\/\//i.test(s.url)).slice(0, 5);
    for (const s of en) {
      const cizgi = yap('i');
      cizgi.style.width = (s.tik / en[0].tik * 100) + '%';
      liste.append(yap('div', { className: 'cubuk' },
        yap('a', { href: s.url, textContent: s.ad, target: '_blank', rel: 'noopener noreferrer' }), cizgi, yap('span', { textContent: s.tik })));
    }
    if (!en.length) liste.append(yap('p', { textContent: 'Sitelerim tablosundan site açtıkça burada sıralanır.' }));
  } catch (e) {
    site.textContent = kategori.textContent = '—';
    liste.append(yap('p', { textContent: e.message }));
  }
}

// Panel yetki kontrolünden sonra görünür; menüden dönüldüğünde de yenilenir
new MutationObserver(() => { if (!icerik.hidden) yukle(); }).observe(icerik, { attributes: true, attributeFilter: ['hidden'] });
if (!icerik.hidden) yukle();
dugme.addEventListener('click', yukle);
