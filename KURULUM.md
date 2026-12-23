# Üye Alanı Kurulum Paketi

## İçerik
- `yetki.js` → site kök dizinine (`/yetki.js`)
- `uye/index.html` → `/uye/index.html`
- Nav linki: `index.html` içindeki menüde İletişim linkinden sonra:
  `<a href="/uye/">Üye Alanı</a>`

## Kurulum adımları
1. Depoya iki dosyayı yerleştirin (GitHub web arayüzü: Add file → Upload files).
2. `index.html` nav menüsüne linki ekleyin.
3. Firebase Console → Authentication → Settings → Authorized domains içinde
   `atalaykeskin-abc.github.io` listeli olduğunu doğrulayın.

## Kullanıcı ekleme
`yetki.js` içindeki `YETKILER` listesine e-posta → rol ekleyin:
- `admin` : tam yetki + yönetici paneli
- `uye`   : standart içerik
- `misafir`: salt görüntüleme

## Güvenlik notu
Beyaz liste istemci tarafındadır (UX kapısı). Gerçek içerik koruması için
içerikleri Firestore'da tutun ve güvenlik kuralında e-posta kontrolü yapın:

rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /icerikler/{doc} {
      allow read: if request.auth != null &&
        request.auth.token.email in ['atalaykeskin@gmail.com'];
    }
  }
}
