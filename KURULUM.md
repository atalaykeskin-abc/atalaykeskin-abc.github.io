# Firestore tabanlı yetki sistemi

## Mimari

| Bileşen | Görev |
|---------|--------|
| `yetki.js` | Firebase app, rol okuma/yazma (koleksiyon: `yetkiler`) |
| `auth.js` | Ana sayfa giriş + admin menü linki |
| `manage.html` | Admin paneli: kullanıcı ekle / sil / listele |
| `uye/index.html` | Üye alanı (misafir+) |
| `firestore.rules` | Sunucu tarafı erişim kuralları |

Belge yolu: **`yetkiler/{e-posta-küçük-harf}`**

Alanlar:
- `email` (string) — belge kimliği ile aynı
- `role` — `admin` | `uye` | `misafir`
- `not` (isteğe bağlı)
- `updatedAt` (timestamp)

## Firebase Console adımları (bir kez)

### 1. Firestore’u aç
1. [Proje özeti](https://console.firebase.google.com/project/keskintekno-11267/overview)
2. **Build → Firestore Database → Create database**
3. Production mode seçin → konum (ör. `eur3` veya size yakın)

### 2. Güvenlik kurallarını yayınla
1. Firestore → **Rules**
2. Depodaki `firestore.rules` içeriğini yapıştır → **Publish**

### 3. İlk admin belgesi (bootstrap)
Kurallar, admin kontrolünü yine `yetkiler` koleksiyonundan okur. Bu yüzden **ilk admin’i Console’dan** eklemeniz gerekir:

1. Firestore → **Data** → **Start collection**
2. Collection ID: `yetkiler`
3. Document ID: `atalaykeskin@gmail.com` (tamamen küçük harf)
4. Alanlar:
   - `email` (string): `atalaykeskin@gmail.com`
   - `role` (string): `admin`
5. Save

Bundan sonra yeni kullanıcılar **Yönetim Paneli** (`/manage.html`) üzerinden eklenir; kodda sabit liste yoktur.

### 4. Authorized domains
Authentication → Settings → Authorized domains içinde:
- `atalaykeskin-abc.github.io`
- `localhost` (geliştirme)

## Roller

| Rol | Üye alanı | Yönetim paneli |
|-----|-----------|----------------|
| misafir | salt okuma | hayır |
| uye | geniş içerik | hayır |
| admin | tam | evet |

## CLI ile kural deploy (isteğe bağlı)

```bash
npm i -g firebase-tools
firebase login
firebase use keskintekno-11267
firebase deploy --only firestore:rules
```

`firebase.json` depoda `firestore.rules` dosyasına işaret eder.

## Güvenlik notu

İstemci tarafı gizleme yalnızca UX’tir. Asıl koruma `firestore.rules` ile sağlanır. Hassas dosyaları GitHub Pages’e koymayın; Firestore / Storage + kurallar kullanın.
