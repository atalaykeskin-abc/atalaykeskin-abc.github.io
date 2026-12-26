// Generated public baseline. Edit site-src/career-inventory.json and rebuild.
export const INVENTORY = {
  "schemaVersion": 1,
  "release": "20261226-inventory1",
  "title": "Kariyer ve uzmanlık envanteri",
  "scope": "Mevcut genel site ve depodaki genel PDF kaynaklarının insan tarafından incelenmiş başlangıç envanteri. Canlı panel override’ları ve panelden yüklenen PDF içerikleri bu özetle otomatik birleştirilmez.",
  "sources": [
    {
      "id": "detail-tr",
      "label": "Ayrıntılı özgeçmiş · TR",
      "url": "/atalay-keskin-ozgecmis-tr.pdf",
      "publication": "ozgecmis-tr",
      "kind": "pdf",
      "pages": 4,
      "sha256": "a89c85e87db2efafe6a7802c3a61d5c86d359882da9892cb1e46c83471c8abfb"
    },
    {
      "id": "short-tr",
      "label": "Kısa CV · TR",
      "url": "/atalay-keskin-cv-tr.pdf",
      "publication": "cv",
      "kind": "pdf",
      "pages": 2,
      "sha256": "6ce36f6b141f07956b70d1a1510473d2b6842cc0dc2852817b51db3e12ef16c3"
    },
    {
      "id": "detail-en",
      "label": "Detailed résumé · EN",
      "url": "/en/atalay-keskin-resume-en.pdf",
      "publication": "ozgecmis-en",
      "kind": "pdf",
      "pages": 4,
      "sha256": "e561a8aa50589295c40789e7203c6fb01c826554b128e0210b4ad14792f4e48e"
    },
    {
      "id": "short-en",
      "label": "CV · EN",
      "url": "/en/atalay-keskin-cv-en.pdf",
      "publication": "cv-en",
      "kind": "pdf",
      "pages": 2,
      "sha256": "c5d5d690dcf93f91590c7d58200c351713b0c3c3efe82b6ad40c9e257826d517"
    },
    {
      "id": "catalogue-tr",
      "label": "Katalog · TR",
      "url": "/katalog/Atalay-Keskin.pdf",
      "publication": "katalog",
      "kind": "pdf",
      "pages": 6,
      "sha256": "0eb5226c07682f2b6cf1228a5d53aff960f71474e5bc2259d6ff6b5a4f5f29c5"
    },
    {
      "id": "catalogue-en",
      "label": "Catalogue · EN",
      "url": "/en/atalay-keskin-catalogue-en.pdf",
      "publication": "katalog-en",
      "kind": "pdf",
      "pages": 6,
      "sha256": "0554f567e3bf98bdf74931e383c57d0de92714b6de3d6f0a94adbea4dce29097"
    },
    {
      "id": "legacy-tr",
      "label": "Önceki ayrıntılı CV · TR",
      "url": "/atalay-keskin-cv-2026.pdf",
      "kind": "pdf",
      "pages": 5,
      "sha256": "246b43455640d09096a27e60b2aa283b2ac80344c3991e3bb2da382f0f67660e"
    },
    {
      "id": "site-tr",
      "label": "Genel portföy · TR",
      "url": "/",
      "kind": "site",
      "sha256": "b6d373e1b4ec08ac0b170408b78bb9c4a1496022610bb29ecadc38bea5208e24"
    },
    {
      "id": "site-en",
      "label": "Public portfolio · EN",
      "url": "/en/",
      "kind": "site",
      "sha256": "346ce6e923125346c902affca0c942b0e82e7688e9018916d957bf94a0a256ab"
    }
  ],
  "domains": [
    {
      "id": "ndt",
      "label": "Tahribatsız muayene",
      "description": "Yöntem bilgisi, saha muayeneleri, prosedürler ve teknik yönetim.",
      "framework": "ISO 9712; yöntem ve uygulama kaynakları. Sürüm/güncellik teyidi ayrı iştir."
    },
    {
      "id": "periodic",
      "label": "Periyodik kontrol",
      "description": "Basınçlı ve kaldırma ekipmanları, kontrol koordinasyonu ve kayıtlar.",
      "framework": "İş Ekipmanlarının Kullanımında Sağlık ve Güvenlik Şartları Yönetmeliği. Güncel metin henüz doğrulanmadı."
    },
    {
      "id": "gasfree",
      "label": "Gazdan arındırma ve gaz ölçümü",
      "description": "Gasfree, kapalı alan ve denizcilikle ilişkili saha ve eğitim geçmişi.",
      "framework": "Gemi ve Su Araçlarında Gazdan Arındırma Yönetmeliği. Kariyerle bağlantısı kullanıcı tarafından belirtildi; güncel metin/kişisel yetki teyidi yok."
    },
    {
      "id": "quality",
      "label": "Kalite yönetimi",
      "description": "Kalite sistemi uygulamaları, süreçler, dokümantasyon ve tetkik eğitimleri.",
      "framework": "ISO 9001. Kaynak sürümü teyit edilecek; kişisel veya kuruluş belgesi olarak yorumlanmaz."
    },
    {
      "id": "inspection",
      "label": "Muayene ve teknik sistem yönetimi",
      "description": "Teknik sorumluluklar, prosedürler ve akreditasyon çalışmalarında koordinasyon.",
      "framework": "ISO/IEC 17020. Deneyim, kişisel akreditasyon anlamına gelmez."
    },
    {
      "id": "digital",
      "label": "Dijital uygulamalar ve mühendislik",
      "description": "Raporlama, web/dokümantasyon, prototip ve mühendislik temeli.",
      "framework": "Mesleki araç ve çalışmalar; resmî muayene veya uygunluk kararı yerine geçmez."
    }
  ],
  "records": [
    {
      "id": "profile",
      "title": "Mesleki kimlik ve güncel çalışma durumu",
      "type": "profil",
      "domains": [
        "ndt",
        "periodic",
        "gasfree",
        "quality",
        "inspection",
        "digital"
      ],
      "summary": "Makine mühendisi; 21 yılı aşkın deneyim. Serbest çalışma, Türkiye genelinde iş arayışı ve seyahat uygunluğu güncel metinlerde yer alıyor.",
      "sources": [
        "detail-tr",
        "short-tr",
        "detail-en",
        "short-en",
        "catalogue-tr",
        "catalogue-en",
        "site-tr",
        "site-en"
      ],
      "locations": "Ayrıntılı/kısa CV s.1; katalog s.1–2 ve 6; site üst giriş ve kariyer.",
      "note": "Deneyim süresini şimdilik otomatik artırmıyoruz; süre ve güncel durum ayrı tarihli alanlara dönüşecek."
    },
    {
      "id": "meckon",
      "title": "Meckon Engineering · Mart–Aralık 2026",
      "type": "deneyim",
      "domains": [
        "ndt",
        "periodic",
        "quality",
        "inspection"
      ],
      "summary": "Periyodik Kontrol ve NDT Teknik Müdürü; TS EN ISO/IEC 17020 Sistem Yöneticisi. Teknik onay, kontrol operasyonları ve sistem çalışmaları birlikte anlatılıyor.",
      "sources": [
        "detail-tr",
        "short-tr",
        "detail-en",
        "short-en",
        "catalogue-tr",
        "catalogue-en",
        "site-tr",
        "site-en"
      ],
      "locations": "CV s.1; katalog s.5; site kariyer.",
      "note": "Katalog yıl düzeyinde, CV/site ay düzeyinde. Bu bir tarih çelişkisi değil, gösterim hassasiyeti farkı."
    },
    {
      "id": "sos",
      "title": "S.O.S. · Eylül 2025–Ocak 2026",
      "type": "deneyim",
      "domains": [
        "periodic"
      ],
      "summary": "Periyodik Kontrol Teknik Müdürü. İş ekipmanları yönetmeliğiyle görev bağlantısı açık.",
      "sources": [
        "detail-tr",
        "short-tr",
        "detail-en",
        "short-en",
        "catalogue-tr",
        "catalogue-en",
        "site-tr",
        "site-en"
      ],
      "locations": "CV s.1; katalog s.5; site kariyer.",
      "note": "Uzun ve kısa kurum adları tek kurum kimliğine bağlanmalı."
    },
    {
      "id": "parion",
      "title": "PARION · 2007–Temmuz 2025",
      "type": "deneyim",
      "domains": [
        "ndt",
        "periodic",
        "inspection",
        "digital"
      ],
      "summary": "NDT Teknik Müdürü; teknik gözetim, muayene koordinasyonu, sektör uygulamaları ve web/dijital dokümantasyon çalışmaları.",
      "sources": [
        "detail-tr",
        "short-tr",
        "detail-en",
        "short-en",
        "catalogue-tr",
        "catalogue-en",
        "site-tr",
        "site-en"
      ],
      "locations": "Ayrıntılı CV s.1; kısa TR CV s.2; katalog s.5; site kariyer.",
      "note": "Kuruluşa ait yetkilendirme çalışmalarını kişinin kendi belgesiyle birleştirmemek gerekiyor."
    },
    {
      "id": "icdas",
      "title": "İÇDAŞ · Eylül 2004–Mart 2007",
      "type": "deneyim",
      "domains": [
        "ndt",
        "periodic"
      ],
      "summary": "Haddehane vinç mekanik bakım mühendisliği; basınçlı kap, malzeme, imalat ve demiryolu muayene deneyimi.",
      "sources": [
        "detail-tr",
        "short-tr",
        "detail-en",
        "short-en",
        "catalogue-tr",
        "catalogue-en",
        "site-tr",
        "site-en"
      ],
      "locations": "Ayrıntılı CV s.2; kısa TR CV s.2; katalog s.5; site kariyer.",
      "note": "Mühendislik görevi ve muayene uygulaması aynı deneyimin ayrı sorumlulukları olarak korunmalı."
    },
    {
      "id": "military",
      "title": "Askerlik ve önceki deneyim · Nisan 2003–Mart 2004",
      "type": "deneyim",
      "domains": [
        "periodic"
      ],
      "summary": "Ayrıntılı özgeçmişte yedek subaylık ve kazan dairesi kontrol anlatımı; kısa TR CV’de yalnız tamamlanma dönemi var.",
      "sources": [
        "detail-tr",
        "short-tr",
        "detail-en",
        "short-en",
        "legacy-tr"
      ],
      "locations": "Ayrıntılı CV s.2; kısa TR CV s.2; eski CV s.1–2.",
      "note": "Eski CV’deki kısa 2003 ifadesi ayrıntılı dönemle aynı hassasiyette değil. Genel sitede yer almaması seçki olabilir."
    },
    {
      "id": "education",
      "title": "Makine mühendisliği ve programcılık temeli",
      "type": "egitim",
      "domains": [
        "digital"
      ],
      "summary": "Selçuk Üniversitesi 1998–2002; Ordu Teknik Lisesi Bilgisayar Programcılığı 1994–1998. Stajlar ayrıntılı özgeçmişte mevcut.",
      "sources": [
        "detail-tr",
        "short-tr",
        "detail-en",
        "short-en",
        "catalogue-tr",
        "catalogue-en",
        "site-tr",
        "site-en"
      ],
      "locations": "CV s.2; katalog s.2; site eğitim.",
      "note": "Stajlar ve okul geçmişi tek eğitim kaydından farklı uzunlukta sunulmalı."
    },
    {
      "id": "levels",
      "title": "NDT yöntem ve seviye beyanları",
      "type": "yetkinlik",
      "domains": [
        "ndt"
      ],
      "summary": "UT, MT, PT ve RT Seviye 3; VT Seviye 2, genel CV/site metinlerinde beyan ediliyor.",
      "sources": [
        "detail-tr",
        "short-tr",
        "detail-en",
        "short-en",
        "catalogue-tr",
        "catalogue-en",
        "site-tr",
        "site-en"
      ],
      "locations": "CV temel yetkinlikler; katalog s.3; site uzmanlık.",
      "note": "Eğitim geçmişindeki tarih, sertifika tarihi değildir. Bu envanter güncel belge geçerliliği doğrulaması yapmaz."
    },
    {
      "id": "periodic-training",
      "title": "İş ekipmanı ve periyodik kontrol eğitimleri",
      "type": "egitim",
      "domains": [
        "periodic"
      ],
      "summary": "Ayrıntılı özgeçmişte iş ekipmanları, kaldırma/basınçlı ekipman ve rüzgâr türbini servis asansörü eğitim kayıtları bulunuyor.",
      "sources": [
        "detail-tr",
        "detail-en",
        "short-tr",
        "short-en",
        "site-tr",
        "site-en"
      ],
      "locations": "Ayrıntılı TR CV s.3 tablo; kısa CV yetkinlikler; site uzmanlık/kariyer.",
      "note": "Eğitim, fiilî görev ve güncel çalışma yetkisi ayrı kayıt tipleri olmalı."
    },
    {
      "id": "gas-training",
      "title": "Gaz ölçümü, gasfree ve denizcilik geçmişi",
      "type": "egitim",
      "domains": [
        "gasfree"
      ],
      "summary": "Ayrıntılı özgeçmişte gaz ölçüm uzmanlığı, cihaz kullanımı/bakımı ve IMDG eğitim kayıtları; kısa CV’de gaz/gasfree/kapalı alan özeti var.",
      "sources": [
        "detail-tr",
        "detail-en",
        "short-tr",
        "short-en",
        "legacy-tr",
        "site-tr",
        "site-en"
      ],
      "locations": "Ayrıntılı TR CV s.4; kısa CV temel yetkinlikler; site gaz ve radyasyon kartı.",
      "note": "Katalogda ayrı gasfree alanı yok. Yönetmelik bağlantısını ve somut görev örneklerini ayrıca eşlemek gerekiyor; yetki varsayılmıyor."
    },
    {
      "id": "radiation",
      "title": "Radyasyon ölçümü ve korunma",
      "type": "egitim",
      "domains": [
        "ndt",
        "gasfree"
      ],
      "summary": "Ayrıntılı özgeçmişte radyasyon eğitimi geçmişi; kısa CV/site metinlerinde saha ve ölçüm boyutu mevcut.",
      "sources": [
        "detail-tr",
        "detail-en",
        "short-tr",
        "short-en",
        "legacy-tr",
        "site-tr",
        "site-en"
      ],
      "locations": "Ayrıntılı TR CV s.4; site gaz ve radyasyon kartı.",
      "note": "Radyasyon ve gaz faaliyetlerini aynı kartta gösterirken teknik kapsamlarını ayrı tutmak gerekiyor."
    },
    {
      "id": "quality-training",
      "title": "ISO 9001 iç tetkik ve kalite uygulamaları",
      "type": "egitim",
      "domains": [
        "quality"
      ],
      "summary": "Ayrıntılı özgeçmişte ISO 9001 iç tetkik eğitimi; CV/site sistem ve doküman kontrolü anlatımı.",
      "sources": [
        "detail-tr",
        "detail-en",
        "short-tr",
        "short-en",
        "legacy-tr",
        "site-tr",
        "site-en"
      ],
      "locations": "Ayrıntılı TR CV s.3 tablo; CV uzmanlık; site kalite kartı.",
      "note": "ISO 9001 kalite alanı ayrı görünür olmalı; bu kayıt kişisel ISO 9001 belgesi anlamına gelmez."
    },
    {
      "id": "inspection-training",
      "title": "ISO/IEC 17020 sistem ve tetkik geçmişi",
      "type": "egitim",
      "domains": [
        "inspection",
        "quality"
      ],
      "summary": "Ayrıntılı özgeçmişte sistem, güncelleme ve kuruluş içi tetkik eğitimleri; kariyerde teknik/sistem sorumlulukları.",
      "sources": [
        "detail-tr",
        "detail-en",
        "short-tr",
        "short-en",
        "legacy-tr",
        "catalogue-tr",
        "catalogue-en",
        "site-tr",
        "site-en"
      ],
      "locations": "Ayrıntılı TR CV s.3; CV deneyimler; katalog s.2 ve 5; site kariyer/uzmanlık.",
      "note": "Kişisel deneyim, eğitim ve kuruluşun akreditasyonu aynı alan olmamalı."
    },
    {
      "id": "pipe-dr",
      "title": "Boru et kalınlığı · dijital radyografi",
      "type": "calisma",
      "domains": [
        "ndt"
      ],
      "summary": "CV/katalogda petrokimya uygulaması; sitede kişisel rol ve maskelenmiş rapor/görsel kesitleriyle çalışma kartı.",
      "sources": [
        "detail-tr",
        "detail-en",
        "short-tr",
        "short-en",
        "catalogue-tr",
        "catalogue-en",
        "site-tr",
        "site-en"
      ],
      "locations": "CV s.1; katalog s.4; site projeler / pipe-dr.",
      "note": "Teknik sonuç, kalan ömür veya işletmeye uygunluk kararı olarak genellenmemeli."
    },
    {
      "id": "forging-ut",
      "title": "Alüminyum dövme UT çalışması",
      "type": "calisma",
      "domains": [
        "ndt"
      ],
      "summary": "Sitede uygulama, kişisel rol ve maskelenmiş rapor kesiti var. Katalogdaki titanyum PAUT örneğiyle aynı çalışma değil.",
      "sources": [
        "site-tr",
        "site-en"
      ],
      "locations": "Site projeler / forging-ut.",
      "note": "Malzeme ve yöntem farklı olduğu için titanyum PAUT kartıyla tek proje olarak birleştirilmemeli."
    },
    {
      "id": "titanium-paut",
      "title": "Savunma sanayisi · titanyum PAUT",
      "type": "calisma",
      "domains": [
        "ndt"
      ],
      "summary": "Katalogda titanyum/PAUT çalışması; ayrıntılı CV’de PAUT ve savunma sanayisi kapsamı daha genel anlatılmış.",
      "sources": [
        "catalogue-tr",
        "catalogue-en",
        "detail-tr",
        "detail-en",
        "short-en"
      ],
      "locations": "Katalog s.4; ayrıntılı CV s.1.",
      "note": "Ayrı çalışma kimliği, kişisel rol ve paylaşılabilir dayanak netleştirilmeli. Mevcut dövme UT kartı bu çalışmanın yerine geçmez."
    },
    {
      "id": "rail-ut",
      "title": "Demiryolu aks ve tekerlek UT",
      "type": "calisma",
      "domains": [
        "ndt"
      ],
      "summary": "İÇDAŞ ve sonraki deneyimlerde demiryolu kapsamı; sitede mesleki geçmiş türünde ayrı çalışma kartı.",
      "sources": [
        "detail-tr",
        "short-tr",
        "detail-en",
        "short-en",
        "catalogue-tr",
        "catalogue-en",
        "site-tr",
        "site-en"
      ],
      "locations": "CV s.1–2; katalog s.4; site projeler / rail-ut.",
      "note": "Farklı kurum/dönemlerdeki uygulamalar tek müşteri projesi gibi birleştirilmemeli."
    },
    {
      "id": "wind-lift",
      "title": "Rüzgâr türbini erişim asansörleri",
      "type": "calisma",
      "domains": [
        "periodic"
      ],
      "summary": "CV/katalogda ve site kariyerinde periyodik kontrol deneyimi mevcut; seçilmiş projelerde bağımsız kart yok.",
      "sources": [
        "detail-tr",
        "short-tr",
        "detail-en",
        "short-en",
        "catalogue-tr",
        "catalogue-en",
        "site-tr",
        "site-en"
      ],
      "locations": "PARION kariyer anlatımı; katalog s.4.",
      "note": "NDT dışındaki gerçek çalışma örneklerini görünür yapmak için aday; yeni ayrıntı uydurulmayacak."
    },
    {
      "id": "flange",
      "title": "Flanş ve tork yönetimi",
      "type": "calisma",
      "domains": [
        "periodic",
        "digital"
      ],
      "summary": "CV/katalogda flanş yönetimi; ayrıntılı özgeçmişte eğitim kaydı var.",
      "sources": [
        "detail-tr",
        "detail-en",
        "short-en",
        "catalogue-tr",
        "catalogue-en",
        "legacy-tr"
      ],
      "locations": "Ayrıntılı CV s.1 ve TR s.4; katalog s.4.",
      "note": "Periyodik kontrol ile ilişkisi editoryal sınıflandırma önerisidir; bu faaliyetin yasal periyodik kontrol olduğu iddia edilmez."
    },
    {
      "id": "digital-reporting",
      "title": "Dijital raporlama ve web yönetimi",
      "type": "yetkinlik",
      "domains": [
        "digital"
      ],
      "summary": "Excel/makrolar, teknik dokümantasyon, AutoCAD/SAP ve temel PHP/web; PARION web altyapısı ve belge yönetimi deneyimi.",
      "sources": [
        "detail-tr",
        "short-tr",
        "detail-en",
        "short-en",
        "legacy-tr",
        "site-tr",
        "site-en"
      ],
      "locations": "CV beceriler ve PARION; site dijital destek.",
      "note": "Somut araç/çıktı örnekleri ayrı çalışma olarak netleştirilmeli; katalogda bu boyut görünür değil."
    },
    {
      "id": "assistant",
      "title": "Muayene bilgi asistanı prototipi",
      "type": "calisma",
      "domains": [
        "digital",
        "ndt",
        "periodic"
      ],
      "summary": "Sitede bilgi erişimini destekleyen geliştirme aşamasındaki prototip olarak yer alıyor.",
      "sources": [
        "site-tr",
        "site-en"
      ],
      "locations": "Site projeler / prototype.",
      "note": "Tamamlanmış veya doğrulanmış muayene karar sistemi olarak sunulmayacak; CV’ye seçilip seçilmeyeceği sonraki aşamada kararlaştırılacak."
    },
    {
      "id": "scara",
      "title": "SCARA bitirme projesi · 2002",
      "type": "calisma",
      "domains": [
        "digital"
      ],
      "summary": "Makine mühendisliği bitirme projesi kapsamında robotik manipülatör tasarımı ve imalatı.",
      "sources": [
        "detail-tr",
        "short-tr",
        "detail-en",
        "short-en",
        "legacy-tr",
        "site-tr",
        "site-en"
      ],
      "locations": "CV s.2; site eğitim ve projeler.",
      "note": "Endüstriyel müşteri projesinden ayrı türde tutulmalı."
    }
  ],
  "findings": [
    {
      "id": "gas-visibility",
      "kind": "sunum",
      "domains": [
        "gasfree"
      ],
      "title": "Gasfree kariyer boyutu görünürlük kazanmalı",
      "detail": "CV’de ayrı kapsam var; sitede radyasyonla aynı kartta, katalogda ayrı alan değil. Bu bir yanlış bilgi tespiti değil, daha geniş kariyer sunumu ihtiyacı.",
      "sources": [
        "detail-tr",
        "short-tr",
        "site-tr",
        "catalogue-tr"
      ],
      "next": "Gasfree için mevcut görev/çalışma kayıtlarını eşle; yönetmelik künyesini ayrıca doğrula."
    },
    {
      "id": "quality-separate",
      "kind": "sunum",
      "domains": [
        "quality",
        "inspection"
      ],
      "title": "ISO 9001 ile ISO/IEC 17020 boyutlarını ayır",
      "detail": "Mevcut site kalite/sistem kartında iki alanı birlikte özetliyor. Kalite uygulaması, muayene yönetimi, eğitim ve kuruluş akreditasyonunu farklı ilişkilerle sunmak gerekiyor.",
      "sources": [
        "detail-tr",
        "site-tr",
        "catalogue-tr"
      ],
      "next": "Ortak kayıtta kaynak ve kayıt türlerini ayır; kişisel akreditasyon iddiası oluşturma."
    },
    {
      "id": "paut-ut",
      "kind": "esleme",
      "domains": [
        "ndt"
      ],
      "title": "Titanyum PAUT ile alüminyum dövme UT farklı çalışmalar",
      "detail": "Katalog ve site farklı malzeme/yöntem örnekleri sunuyor. Bunlar aynı çalışmanın çelişkili versiyonları kabul edilmeyecek.",
      "sources": [
        "catalogue-tr",
        "catalogue-en",
        "site-tr",
        "site-en"
      ],
      "next": "Ayrı çalışma kimlikleri ve kaynak bağlantıları oluştur."
    },
    {
      "id": "non-ndt-cases",
      "kind": "sunum",
      "domains": [
        "periodic",
        "gasfree",
        "quality",
        "inspection",
        "digital"
      ],
      "title": "Seçilmiş çalışmalar NDT ağırlıklı",
      "detail": "Site projeler alanı NDT örneklerine odaklı; periyodik kontrol, gasfree ve yönetim boyutları daha çok kariyer/uzmanlık metinlerinde kalıyor.",
      "sources": [
        "site-tr",
        "detail-tr",
        "catalogue-tr"
      ],
      "next": "Mevcut doğrulanabilir bilgiden NDT dışı çalışma örneklerini seç; yeni proje/sonuç icat etme."
    },
    {
      "id": "short-parity",
      "kind": "esleme",
      "domains": [
        "digital",
        "periodic"
      ],
      "title": "İki sayfalık TR/EN CV’nin ayrıntı düzeyi farklı",
      "detail": "EN CV askerlik görev anlatımı ve seçilmiş eğitim özeti içeriyor; TR kısa CV daha seçici. Aynı sayfa sayısı aynı içerik sözleşmesi anlamına gelmiyor.",
      "sources": [
        "short-tr",
        "short-en",
        "detail-tr",
        "detail-en"
      ],
      "next": "Kısa CV seçki kuralını belirle; bilinçli kısaltmayı hata diye işaretleme."
    },
    {
      "id": "catalogue-levels",
      "kind": "esleme",
      "domains": [
        "ndt",
        "inspection"
      ],
      "title": "Kataloglarda belge beyanının sınırını hizala",
      "detail": "EN katalog s.3 güncel geçerlilik/kapsam kontrolü ve kişisel akreditasyon ayrımını açıkça belirtiyor. TR katalog s.3 aynı açıklamayı içermiyor.",
      "sources": [
        "catalogue-tr",
        "catalogue-en",
        "site-tr"
      ],
      "next": "Yeni şablonlarda aynı doğrulama sınırı ve kaynak sürümü kullan."
    },
    {
      "id": "sources-version",
      "kind": "kaynak",
      "domains": [
        "ndt",
        "periodic",
        "gasfree",
        "quality",
        "inspection"
      ],
      "title": "Standart ve mevzuat künyeleri sürümlenecek",
      "detail": "Mevcut kariyer metinleri kaynaklara atıf yapıyor; ancak yürürlükteki sürümler ve tüm değişiklikler bu aşamada doğrulanmış değil. ISO 9712:2026 ifadesi teyit edilmiş sürüm olarak kaydedilmiyor.",
      "sources": [
        "detail-tr",
        "site-tr",
        "legacy-tr"
      ],
      "next": "Kaynak kitaplığını kuruluş ve revizyonla kur; teyit olmadan uygunluk kuralı çalıştırma."
    },
    {
      "id": "training-certificate",
      "kind": "kaynak",
      "domains": [
        "ndt",
        "periodic",
        "gasfree",
        "quality",
        "inspection"
      ],
      "title": "Eğitim kaydı ile belge/yetki kaydı farklı",
      "detail": "Ayrıntılı özgeçmişteki eğitim tarihleri ve seviyeleri kişisel sertifikanın geçerlilik tarihleri değildir. Kuruluş belgesi de kişinin belgesi değildir.",
      "sources": [
        "detail-tr",
        "detail-en",
        "legacy-tr"
      ],
      "next": "Aşama 2’de ayrı kayıt türleri kur; özel sertifika/sağlık verisini genel veri paketine alma."
    },
    {
      "id": "dates-selection",
      "kind": "esleme",
      "domains": [
        "ndt",
        "periodic",
        "digital"
      ],
      "title": "Tarih hassasiyeti ve seçki kuralları tanımlanacak",
      "detail": "Katalogda yıl, kariyer/CV’de ay düzeyi kullanılıyor. Stajlar, askerlik ve eğitim geçmişi farklı çıktılarda farklı uzunlukta.",
      "sources": [
        "detail-tr",
        "short-tr",
        "short-en",
        "catalogue-tr",
        "site-tr"
      ],
      "next": "Tek tarih kaydı + çıktı seçkisi; eksik ay/günleri varsayma."
    }
  ]
};
