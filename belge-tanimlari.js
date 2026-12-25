// Kamuya açık belge alanları. Üye kaynakları bu koleksiyona yazılmaz.
export const BELGELER = [
  {id:'cv',dil:'tr',ad:'Türkçe CV',tur:'cv',varsayilan:'/atalay-keskin-cv-2026.pdf',gorunum:'/cv/'},
  {id:'ozgecmis-tr',dil:'tr',ad:'Türkçe ayrıntılı özgeçmiş',tur:'ozgecmis',varsayilan:'/atalay-keskin-ozgecmis-tr.pdf'},
  {id:'katalog',dil:'tr',ad:'Türkçe katalog',tur:'katalog',varsayilan:'/katalog/Atalay-Keskin.pdf',gorunum:'/katalog/'},
  {id:'cv-en',dil:'en',ad:'English CV',tur:'cv',varsayilan:'/en/atalay-keskin-cv-en.pdf'},
  {id:'ozgecmis-en',dil:'en',ad:'English detailed résumé',tur:'ozgecmis',varsayilan:'/en/atalay-keskin-resume-en.pdf'},
  {id:'katalog-en',dil:'en',ad:'English catalogue',tur:'katalog',varsayilan:'/en/atalay-keskin-catalogue-en.pdf',gorunum:'/en/katalog/'}
];
export const belgeTanim = id => BELGELER.find(b=>b.id===id);
