# Kuğulu Takı — E-Ticaret Site Altyapısı (Shopier Entegrasyonlu)

Swarovski zarafeti ile modern Instagram/TikTok butik e-ticaret deneyimini birleştiren, tamamen mobil uyumlu ve **Shopier ödeme altyapısına** doğrudan bağlı mağaza altyapısı.

## Klasör Yapısı

- `index.html` — Ana mağaza sayfası (doğrudan tarayıcıda açılabilir)
- `css/styles.css` — Lüks mücevher tasarım sistemi (Alabaster, Siyah Kadife & Şampanya Gold)
- `js/config.js` — Marka adı, duyurular, Instagram, TikTok (yakında), WhatsApp ve hazır hediye notları
- `js/products.js` — Ürün kataloğu, fiyatlar ve doğrudan Shopier ürün linkleri
- `js/app.js` — Filtreleme, ürün detay galerisi, canlı hediye not kartı önizleyici ve sepet sistemi
- `public/images/` — Marka logosu ve tüm ürün/LED kutu/not kartı fotoğrafları

## Nasıl Özelleştirilir?

1. **TikTok veya WhatsApp Eklemek İçin:** `js/config.js` dosyasını açıp `tiktokUrl` veya `whatsappNumber` alanlarını doldurmanız yeterlidir; sitedeki butonlar otomatik aktif olur.
2. **Yeni Ürün Eklemek veya Fiyat Güncellemek İçin:** `js/products.js` dosyasındaki listeye yeni ürününüzü ve Shopier ürün linkini eklemeniz yeterlidir.

## Ücretsiz Nasıl Yayına Alınır?

Hiçbir kurulum veya sunucu masrafı olmadan bu klasörü doğrudan yayına alabilirsiniz:
1. [app.netlify.com/drop](https://app.netlify.com/drop) adresine gidin.
2. `kugulu-taki` klasörünü sürükleyip bırakın.
3. Siteniz saniyeler içinde canlıya geçer; ardından kendi domaininizi (`kugulutaki.com` gibi) ücretsiz SSL ile bağlayabilirsiniz.
