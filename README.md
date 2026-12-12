# DKN MLBB Counter Lab

Türkçe, mobil öncelikli Mobile Legends: Bang Bang draft ve karşı seçim aracı.

## Çalıştırma
GitHub Pages etkinleştirildiğinde `main` dalına alınan sürüm doğrudan statik site olarak yayınlanabilir. Yerel geliştirme için klasörü bir statik HTTP sunucusuyla açın; `file://` üzerinden açıldığında API ve Service Worker kısıtları oluşabilir.

## Özellikler
- MLBBDex API üzerinden kahraman, eşya ve yama kataloğu
- Rol ve koridor filtreleri
- Beş rakibe kadar draft seçimi
- API'nin sağladığı ölçülmüş eşleşme verilerinden karşı seçim sıralaması
- Mobil uyumlu arayüz ve PWA uygulama kabuğu

## Veri kaynağı ve atıf
Katalog, karşılaşma ve yama verileri [MLBBDex Public API](https://mlbbdex.com/en/api-doc) üzerinden alınır. API dokümantasyonuna göre wiki kaynaklı metinler CC BY-SA kapsamındadır; kaynak atfı gereklidir. Oyun adları, görselleri ve markaları MOONTON ve ilgili hak sahiplerine aittir. Bu proje bağımsız bir hayran aracıdır; MOONTON ile bağlantılı veya onaylı değildir.

## Veri dürüstlüğü
- API verileri canlı Moonton resmi API'si değildir; topluluk tarafından derlenir ve haftalık eşitlenir.
- Karşılaşma verisi bulunmayan kahramanlar için sahte skor üretilmez.
- İstatistiksel ölçümler garanti veya kişisel performans tahmini değildir.
- Kullanıcı hesabı, maç geçmişi ve gerçek zamanlı oyun verisi toplanmaz.

## PWA
`manifest.webmanifest` ve `sw.js` temel uygulama kabuğunu sağlar. iPhone'da Safari üzerinden siteyi açıp Paylaş > Ana Ekrana Ekle yolunu kullanın. İlk yükleme için internet gerekir; API verileri çevrimiçi alınır.

## Geliştirme notu
Bu ilk sıfırdan kurulum sürümüdür. API yanıt şeması, farklı cihazlarda CORS ve gerçek eşleşme alanları ayrıca test edilmelidir. 6 eşyalı, kahramana/koridora özel build görünümü ve otomatik yama bildirimleri sonraki geliştirme aşamasıdır.
