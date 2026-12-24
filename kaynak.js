// Üye kaynakları: Firestore "icerikler" (üye okur, admin yazar), dosyalar parçalı saklanır
import { dbAl } from '/yetki.js';
import { doc, setDoc, getDoc, getDocs, deleteDoc, collection, query, where, Bytes }
  from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const PARCA = 900000, EN_BUYUK = 10 * 1024 * 1024;
const ref = id => doc(dbAl(), 'icerikler', id);

export async function listele() {
  const s = await getDocs(query(collection(dbAl(), 'icerikler'), where('tip', '==', 'kaynak')));
  return s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => b.zaman - a.zaman);
}

export async function indir(k) {
  const p = [];
  for (let i = 0; i < k.parca; i++) {
    const s = await getDoc(ref(`${k.id}_p${i}`));
    if (!s.exists()) throw new Error('Dosya eksik.');
    p.push(s.data().v.toUint8Array());
  }
  const url = URL.createObjectURL(new Blob(p, { type: 'application/pdf' }));
  Object.assign(document.createElement('a'), { href: url, download: k.dosya }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

async function parcaSil(id, n) {
  await Promise.allSettled(Array.from({ length: n }, (_, i) => deleteDoc(ref(`${id}_p${i}`))));
}

export async function sil(k) {
  await deleteDoc(ref(k.id));
  await parcaSil(k.id, k.parca);
}

export async function yukle(dosya, ad, aciklama, durum) {
  if (dosya.size > EN_BUYUK) throw new Error('PDF en fazla 10 MB olabilir.');
  const veri = new Uint8Array(await dosya.arrayBuffer());
  if (String.fromCharCode(...veri.slice(0, 5)) !== '%PDF-') throw new Error('Seçilen dosya PDF değil.');
  const id = 'k' + Date.now(), parca = Math.ceil(veri.length / PARCA);
  try {
    for (let i = 0; i < parca; i++) {
      durum(`Yükleniyor: ${i + 1} / ${parca}`);
      await setDoc(ref(`${id}_p${i}`), { tip: 'parca', v: Bytes.fromUint8Array(veri.slice(i * PARCA, (i + 1) * PARCA)) });
    }
    await setDoc(ref(id), { tip: 'kaynak', ad: ad || dosya.name.replace(/\.pdf$/i, ''), aciklama, dosya: dosya.name, boyut: dosya.size, parca, zaman: Date.now() });
  } catch (e) { await parcaSil(id, parca); throw e; }
}

// Listeyi verilen <ul> içine çizer; silVar ise yöneticiye silme düğmesi ekler
export async function ciz(ul, { ara = '', silVar = false, hata } = {}) {
  const hepsi = await listele();
  const q = ara.trim().toLocaleLowerCase('tr');
  const yap = (tag, props = {}, ...alt) => { const e = Object.assign(document.createElement(tag), props); e.append(...alt); return e; };
  const dugme = (ad, is, cls) => yap('button', { type: 'button', className: 'btn ' + cls, textContent: ad, onclick: async e => {
    e.target.disabled = true;
    try { await is(); } catch (x) { hata(x); }
    e.target.disabled = false;
  } });
  ul.replaceChildren(...hepsi.filter(k => `${k.ad} ${k.aciklama}`.toLocaleLowerCase('tr').includes(q)).map(k =>
    yap('li', {},
      yap('div', {}, yap('strong', { textContent: k.ad }),
        yap('div', { textContent: [k.aciklama, (k.boyut / 1048576).toFixed(1) + ' MB', new Date(k.zaman).toLocaleDateString('tr-TR')].filter(Boolean).join(' · ') })),
      dugme('İndir', () => indir(k), 'btn-primary'),
      ...(silVar ? [dugme('Sil', async () => { if (confirm(k.ad + ' silinsin mi?')) { await sil(k); await ciz(ul, { ara, silVar, hata }); } }, 'btn-danger')] : []))));
  if (!ul.children.length) ul.append(yap('li', { textContent: q ? 'Eşleşen kaynak yok.' : 'Henüz kaynak yüklenmedi.' }));
  return hepsi.length;
}
