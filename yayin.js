// CV ve katalog dosyaları: Firestore'da yayin/{cv|katalog} + parcalar alt koleksiyonu
import { dbAl } from '/yetki.js';
import { doc, getDoc, setDoc, deleteDoc, serverTimestamp, Bytes }
  from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const PARCA = 900000;               // Firestore belge sınırı 1 MiB
export const EN_BUYUK_MB = 10;
const EN_COK_SAYFA = 40;
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/';
const EK = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/';

const ust = tur => doc(dbAl(), 'yayin', tur);
const alt = (tur, ad) => doc(dbAl(), 'yayin', tur, 'parcalar', ad);
const idler = m => [
  ...Array.from({ length: m.parca }, (_, i) => `${m.surum}_p${i}`),
  ...Array.from({ length: m.sayfa }, (_, i) => `${m.surum}_s${i}`)
];
const sil = (tur, liste) => Promise.allSettled(liste.map(ad => deleteDoc(alt(tur, ad))));

export async function bilgiAl(tur) {
  const s = await getDoc(ust(tur));
  return s.exists() ? s.data() : null;
}

async function parcaAl(tur, ad) {
  const s = await getDoc(alt(tur, ad));
  if (!s.exists()) throw new Error('Eksik parça: ' + ad);
  return s.data().v.toUint8Array();
}

export async function pdfAl(tur, m) {
  const p = await Promise.all(Array.from({ length: m.parca }, (_, i) => parcaAl(tur, `${m.surum}_p${i}`)));
  return new Blob(p, { type: 'application/pdf' });
}

export async function sayfalariAl(tur, m) {
  const p = await Promise.all(Array.from({ length: m.sayfa }, (_, i) => parcaAl(tur, `${m.surum}_s${i}`)));
  return p.map(v => URL.createObjectURL(new Blob([v], { type: 'image/jpeg' })));
}

// PDF sayfalarını kataloğun 4:5 (1200x1500) JPEG biçimine çevirir
async function resimlereCevir(veri, durum) {
  const pdfjs = await import(PDFJS + 'pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs';
  const pdf = await pdfjs.getDocument({
    data: veri, cMapUrl: EK + 'cmaps/', cMapPacked: true, standardFontDataUrl: EK + 'standard_fonts/'
  }).promise;
  if (pdf.numPages > EN_COK_SAYFA) throw new Error(`Katalog en fazla ${EN_COK_SAYFA} sayfa olabilir.`);
  const resimler = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    durum(`Sayfa resmi hazırlanıyor: ${i} / ${pdf.numPages}`);
    const sayfa = await pdf.getPage(i);
    const ham = sayfa.getViewport({ scale: 1 });
    const vp = sayfa.getViewport({ scale: Math.min(1200 / ham.width, 1500 / ham.height) });
    const ic = Object.assign(document.createElement('canvas'), { width: Math.round(vp.width), height: Math.round(vp.height) });
    await sayfa.render({ canvasContext: ic.getContext('2d'), viewport: vp }).promise;
    const c = Object.assign(document.createElement('canvas'), { width: 1200, height: 1500 });
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 1200, 1500);
    g.drawImage(ic, (1200 - ic.width) / 2, (1500 - ic.height) / 2);
    let q = 0.9, blob;
    do { blob = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); q -= 0.1; }
    while (blob.size > PARCA && q > 0.3);
    if (blob.size > PARCA) throw new Error(`${i}. sayfa resmi çok büyük.`);
    resimler.push(new Uint8Array(await blob.arrayBuffer()));
  }
  return resimler;
}

export async function yukle(tur, dosya, durum = () => {}) {
  if (dosya.size > EN_BUYUK_MB * 1024 * 1024) throw new Error(`PDF en fazla ${EN_BUYUK_MB} MB olabilir.`);
  const veri = new Uint8Array(await dosya.arrayBuffer());
  if (String.fromCharCode(...veri.slice(0, 5)) !== '%PDF-') throw new Error('Seçilen dosya PDF değil.');

  // slice(): PDF.js kendisine verilen belleği devralıyor
  const resimler = tur === 'katalog' ? await resimlereCevir(veri.slice(), durum) : [];
  const eski = await bilgiAl(tur);
  const yeni = {
    surum: String(Date.now()), parca: Math.ceil(veri.length / PARCA), sayfa: resimler.length,
    ad: dosya.name.slice(0, 200)
  };
  const icerik = [
    ...Array.from({ length: yeni.parca }, (_, i) => veri.slice(i * PARCA, (i + 1) * PARCA)),
    ...resimler
  ];
  const adlar = idler(yeni);
  try {
    for (let i = 0; i < adlar.length; i++) {
      durum(`Yükleniyor: ${i + 1} / ${adlar.length}`);
      await setDoc(alt(tur, adlar[i]), { v: Bytes.fromUint8Array(icerik[i]) });
    }
    // Tüm parçalar yazıldıktan sonra yeni sürüme geçilir
    await setDoc(ust(tur), { ...yeni, updatedAt: serverTimestamp() });
  } catch (e) {
    await sil(tur, adlar);
    throw e;
  }
  if (eski) await sil(tur, idler(eski));
}

export async function kaldir(tur) {
  const eski = await bilgiAl(tur);
  if (!eski) return;
  await deleteDoc(ust(tur));
  await sil(tur, idler(eski));
}
