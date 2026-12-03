/**
 * Kuğulu Takı - Mağaza Ayarları
 * Marka bilgilerini, sosyal medya linklerini ve kampanya metinlerini buradan kolayca güncelleyebilirsin.
 */
window.SITE_CONFIG = {
  brandName: "Kuğulu Takı",
  tagline: "Zarafetin En Işıltılı Hali",
  shopierStoreUrl: "https://www.shopier.com/kugulutaki",
  // Shopier Ödeme API açıldığında true yap; şimdilik false olduğu için adres iki kez sorulmaz
  shopierApiEnabled: false,
  // Google Analytics 4 Ölçüm Kimliği (örn: "G-XXXXXXXXXX") — KVKK çerez onayı sonrası otomatik aktif olur
  ga4MeasurementId: "",
  // Ana kategori yapısı — ileride yeni takı türleri eklendiğinde buraya eklenebilir
  categories: [
    {
      id: "kugulu-kolye",
      name: "Kuğulu Kolye",
      slug: "/kugulu-kolye.html",
      active: true
    }
  ],
  instagramHandle: "@kugulutaki",
  instagramUrl: "https://www.instagram.com/kugulutaki/",
  // TikTok hesabını açtığında buraya linkini ekle (örn: "https://www.tiktok.com/@kugulutaki")
  tiktokUrl: "",
  // İleride WhatsApp hattı eklersen sadece numarayı yaz (örn: "905551234567")
  whatsappNumber: "",
  currency: "TL",
  announcements: [
    "LED Işıklı Siyah Kadife Kutu & Özel Hediye Not Kartı Her Siparişte Ücretsiz Dahil",
    "Lansmana Özel Tüm Kuğu Kolyelerde %18 İndirim • 549 TL yerine 449 TL",
    "Shopier 256-Bit SSL Güvencesiyle Kredi Kartına Taksit & Güvenli Ödeme"
  ],
  giftNoteTemplates: [
    {
      label: "Romantik (Klasik)",
      text: "Seninle her an daha güzel...\nİyi ki varsın, iyi ki benimlesin.\nSeni çok seviyorum."
    },
    {
      label: "Doğum Günü",
      text: "Yeni yaşın tıpkı bu kuğu gibi zarafet,\nışıltı ve mutlulukla dolsun.\nİyi ki doğdun!"
    },
    {
      label: "Yıldönümü",
      text: "Birlikte geçirdiğimiz her gün\nhayatımın en değerli mücevheri.\nNice güzel yıllarımıza..."
    },
    {
      label: "Zarafet Mesajı",
      text: "Her taktığında ne kadar özel\nolduğunu hatırlaman dileğiyle.\nSevgilerimle..."
    }
  ]
};

/**
 * Gerçek Müşteri Yorumları
 * Shopier veya Instagram'dan gerçek müşteri yorumu geldikçe buraya ekleyebilirsin.
 * Örnek format:
 * { name: "Ayşe Y.", product: "Gümüş Pembe Markiz Kuğu Kolye", text: "Çok zarif ve parlak.", date: "Aralık 2026" }
 */
window.CUSTOMER_REVIEWS = [];
