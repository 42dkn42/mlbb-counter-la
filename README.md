# DKN MLBB Counter Lab

Türkçe, mobil öncelikli Mobile Legends: Bang Bang draft ve karşı seçim aracı.

## Şu anki özellikler
- MLBBDex Public API üzerinden güncel kahraman kataloğu
- Rol ve koridor filtreleri; kahraman, draft, takım, eşya ve sözlük aramalarında Türkçe karakter/aksan duyarsız eşleştirme
- Kahraman detay penceresi: temel özellikler, yetenekler, güçlü/zayıf yönler ve kostümler (kaynakta mevcutsa)
- Beş rakibe kadar draft seçimi
- Rütbe seçilebilir, ölçülmüş karşılaşma verisinden karşı seçim önerileri
- Kahraman + koridor + rütbe bazlı oynanmış build kayıtları
- Meta sıralaması: kazanma, yasaklama ve seçilme oranları; düşük örneklem uyarısı
- Türkçe eşya kataloğu: bonuslar, özel etkiler, pasif/aktif açıklamalar, tarifler, görseller ve kategori alanları (API yanıtında mevcutsa)
- Ayrıntılı eşya penceresi ve aramalı 60 terimlik Türkçe oyun sözlüğü
- Kahraman yetenek açıklamalarında kaynak metni koruyan Türkçe terim eşleştirmeleri
- API uç noktaları bağımsız yüklenir; bir veri servisi geçici olarak hata verse bile diğer başarılı modüller kullanılabilir
- 14 temel karşı eşya için editoryal Türkçe özet/etki açıklamaları; kart ve ayrıntı ekranı çevirinin kısmi olduğunu belirtir, çevrilmemiş kaynak alanları özgün dilinde kalır
- Eşya kategori adları API farklı büyük/küçük harf veya dizi biçiminde döndürse de Türkçe gösterilir
- Tarayıcıda saklanan 6 yuvalı kişisel eşya dizilim oluşturucu; ölçülmüş build verisinden ayrı etiketlenir
- Rakip kahramanların yetenek metinlerinden anahtar kelime çıkaran editoryal eşya karşılıkları (ölçülmüş maç istatistiği değildir)
- Yama listesi ve seçilen sürüm için ayrıntılı notlar; yaygın yama alanları Türkçe etiketlenir, teknik metadata gizlenir, açıklama metinleri kaynak dilinde korunur (API yanıtında mevcutsa)
- GitHub Actions ile JavaScript/HTML statik doğrulaması
- Her push'ta MLBBDex kahraman, eşya, yama, meta, amblem ve savaş büyüsü API kontrolleri; varsayılan dala alındığında aylık zamanlanmış kontrol
- Takımını 5 kahramana kadar kurma ve rol/koridor dağılımı için editoryal kompozisyon kontrolü (istatistiksel sinerji değildir)
- Mobil uyumlu arayüz, PWA manifesti ve çevrimdışı uygulama kabuğu

## Veri kaynağı
[MLBBDex Public API](https://mlbbdex.com/en/api-doc) — anahtarsız JSON API. Kaynağın dokümante ettiği uç noktalar:
- `/api/v1/heroes`
- `/api/v1/heroes/{slug}/counters`
- `/api/v1/heroes/{slug}/builds`
- `/api/v1/items`
- `/api/v1/emblems`
- `/api/v1/spells`
- `/api/v1/patches`
- `/api/v1/rankings`

Katalog ve ölçüm verileri topluluk kaynaklarından derlenir; Moonton'un resmi API'si değildir. MLBBDex, Moonton'un resmi API yayımlamadığını açıkça belirtir. İstatistikler rütbeye göre ölçülür; düşük örneklemli kayıtlar ayrıca işaretlenir.

## Atıf ve lisans
API yanıtlarında yer alan kaynak atıfları korunmalıdır. Wiki kaynaklı olgusal veriler CC BY-SA lisansındadır ve yeniden kullanımda kaynak gösterilmelidir. MLBBDex tarafından yazılmış analiz/build/counter yorumları kendi MIT lisansına tabidir. Moonton oyun varlıkları, kahraman isimleri ve görseller ilgili hak sahiplerine aittir. Bu proje bağımsız bir hayran aracıdır; MOONTON ile bağlantılı veya onaylı değildir.

## Veri dürüstlüğü ve sınırlar
- Karşı seçimler API'deki `weak` listelerinden, seçilen rütbe için gelen negatif avantaj değerinin pozitif karşılığıyla puanlanır.
- Eşleşme kaydı olmayan kahramanlara uydurma skor verilmez.
- Build verileri kaynağın verdiği gerçek oynanmış çekirdek eşya dizilimleridir. API üç veya dört eşya sunuyorsa eksik yuvalar varsayımla doldurulmaz.
- Kazanma/yasaklama/seçilme oranları kaynak ölçüm zamanıyla birlikte sunulur; düşük örneklem uyarısı korunur.
- API verisi gerçek zamanlı maç verisi değildir; senkronizasyon sıklığı kaynak tarafından belirlenir.
- Kullanıcı hesabı, maç geçmişi veya oyuncu kimlik bilgileri toplanmaz.

## PWA
`manifest.webmanifest` ve `sw.js` temel uygulama kabuğunu sağlar. iPhone Safari'de siteyi açıp Paylaş > Ana Ekrana Ekle yolunu kullanın. İlk yükleme ve API verileri için internet gerekir.

## Geliştirme / test
Bu proje statik HTML/CSS/JS olarak çalışır; paket kurulumuna ihtiyaç duymaz. GitHub Pages veya başka bir HTTPS statik barındırma üzerinden yayınlanabilir. Tarayıcı CORS ve mobil Safari testleri yapılmadan üretim kararlılığı varsayılmamalıdır.

## Yayınlama
`.github/workflows/deploy-pages.yml` GitHub Pages için elle başlatılabilen yayın iş akışıdır. GitHub'da Actions > Deploy DKN MLBB Counter Lab to GitHub Pages > Run workflow yoluyla `dkn-sifirdan-turkce` dalı seçilerek yayın başlatılır. İlk çalıştırmada GitHub Pages özelliğinin depo ayarlarında etkinleştirilmesi ve iş akışının gerekli Pages izinlerine sahip olması gerekir. İş akışı başarılı tamamlandığında Actions ortamında gerçek yayın URL'si görünür.

## Kalan doğrulama işleri
- 14 temel karşı eşyanın ayrıntılı etkileri Türkçe; diğer pasif/aktif açıklamaları kaynak metninde korunur ve kontrollü olarak çevrilmeye devam edilebilir.
- Yayın sonrası gerçek iPhone Safari üzerinde uçtan uca test ve cihaz uyumluluğu doğrulaması gerekir.
