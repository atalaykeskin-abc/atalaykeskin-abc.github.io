// Sol menüyü açıp kapatan düğme (yönetim paneli ve üye alanı)
const icerik = document.getElementById('icerik');
const menu = icerik.querySelector('.anamenu');
const dar = matchMedia('(max-width:959px)');
menu.id ||= 'sol-menu';

const dugme = document.createElement('button');
dugme.type = 'button';
dugme.id = 'menu-dugme';
dugme.setAttribute('aria-controls', menu.id);
icerik.prepend(dugme);

// Geniş ekranda tercih hatırlanır; dar ekranda menü kapalı başlar
const tercih = () => { try { return localStorage.getItem('menu') !== 'kapali'; } catch { return true; } };
const ayarla = acik => {
  document.body.classList.toggle('menu-kapali', !acik);
  dugme.textContent = acik ? '✕' : '☰';
  dugme.setAttribute('aria-expanded', String(acik));
  dugme.setAttribute('aria-label', acik ? 'Menüyü kapat' : 'Menüyü aç');
  dugme.title = dugme.getAttribute('aria-label');
};

dugme.onclick = () => {
  const acik = document.body.classList.contains('menu-kapali');
  ayarla(acik);
  if (!dar.matches) { try { localStorage.setItem('menu', acik ? 'acik' : 'kapali'); } catch {} }
};
// Telefonda bir öğe seçilince menü kapanır (Araçlar alt menüsünü açan düğme hariç)
menu.addEventListener('click', e => {
  if (dar.matches && e.target.closest('a,button:not([aria-haspopup])')) ayarla(false);
});
dar.addEventListener('change', () => ayarla(!dar.matches && tercih()));
ayarla(!dar.matches && tercih());
