// Yönetim paneli: üye kaynağı yükleme ve silme
import { ciz, yukle } from '/kaynak.js';

const $ = id => document.getElementById(id);
const msg = $('kp-msg');
const hata = e => { msg.className = 'msg err'; msg.textContent = e.code || e.message; };
const yenile = () => ciz($('kp-liste'), { silVar: true, hata }).catch(hata);

$('kp-yukle').onclick = async () => {
  const dosya = $('kp-dosya').files[0];
  if (!dosya) return hata(new Error('Önce bir PDF seçin.'));
  $('kp-yukle').disabled = true;
  msg.className = 'msg';
  try {
    await yukle(dosya, $('kp-ad').value.trim(), $('kp-aciklama').value.trim(), t => { msg.textContent = t; });
    $('kp-ad').value = $('kp-aciklama').value = $('kp-dosya').value = '';
    msg.textContent = 'Kaynak yüklendi.';
    await yenile();
  } catch (e) { hata(e); }
  $('kp-yukle').disabled = false;
};

const icerik = $('icerik');
new MutationObserver(() => { if (!icerik.hidden) yenile(); }).observe(icerik, { attributes: true, attributeFilter: ['hidden'] });
if (!icerik.hidden) yenile();
