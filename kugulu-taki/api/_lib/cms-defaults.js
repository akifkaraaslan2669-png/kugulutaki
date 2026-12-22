import { isRedisConfigured, redisPipeline } from "./store.js";

const CMS_KEY = "kgl:cms:state:v1";

export const DEFAULT_CMS_STATE = {
  products: [
    {
      id: "siyah-beyaz-cift-kugu",
      sku: "KGL-SBC-05",
      slug: "siyah-beyaz-cift-kugu-kalp-kolye",
      name: "Siyah & Beyaz Çift Kuğu Kalp Kolye",
      shortName: "Siyah Beyaz Çift Kuğu",
      subtitle: "Gümüş Renk Zincir • Siyah & Beyaz Markiz Kalp Formu",
      category: "gumus",
      mainCategory: "kugulu-kolye",
      stoneFilter: "beyaz",
      metal: "Gümüş Renk Kaplama",
      stoneColor: "Siyah & Kristal Beyaz Markiz",
      swatchHex: "#2C2C34",
      price: 499,
      oldPrice: 599,
      discountPercent: 17,
      stock: 15,
      inStock: true,
      published: true,
      badge: "Amiral Seri • Sertifikalı",
      shopierUrl: "https://www.shopier.com/kugulutaki/53882693",
      videos: [
        "/public/videos/siyah-beyaz.mp4"
      ],
      seoTitle: "Siyah & Beyaz Çift Kuğu Kalp Kolye | Kuğulu Takı",
      seoDescription:
        "Siyah ve kristal beyaz taşlı kalp oluşturan çift kuğu kolye. LED ışıklı siyah kadife kutu ve özel hediye not kartı dahil 499 TL — Kuğu Sadakat Sertifikası opsiyonuyla Kuğulu Takı'da.",
      images: [
        "/public/images/p53882693-1.jpg",
        "/public/images/p53882693-2.jpg",
        "/public/images/p53882693-3.jpg",
        "/public/images/p53882693-4.jpg"
      ],
      imageAlts: [
        "Siyah ve Beyaz Çift Kuğu Kalp Kolye - siyah kadife kutuda stüdyo çekimi",
        "Siyah ve Beyaz Çift Kuğu Kalp Kolye - detaylı görünüm",
        "Siyah ve Beyaz Çift Kuğu Kalp Kolye - LED ışıklı hediye kutusu sunumu",
        "Siyah ve Beyaz Çift Kuğu Kalp Kolye - özel hediye not kartı görünümü"
      ],
      description:
        "Birbirine bakan siyah ve kristal beyaz iki kuğunun boyunlarıyla kalp oluşturduğu anlamlı amiral seri çift kuğu kolye. Ömürlük sadakatin sembolü bu özel tasarım; LED ışıklı siyah kadife kutu, kişisel not kartı ve isteğe bağlı QR kodlu Kuğu Sadakat Sertifikası ile unutulmaz bir hediyeye dönüşür.",
      highlights: [
        "Açıldığı an parlayan LED ışıklı siyah kadife kutu ücretsiz dahil",
        "İsteğe bağlı seri numaralı Kuğu Sadakat Sertifikası & QR Şarkı Kartı",
        "Özel tasarım kişiselleştirilebilir hediye not kartı ücretsiz dahil",
        "Siyah ve beyaz zirkon taşlı çift kuğu kalp formu",
        "Shopier 256-Bit SSL güvenli ödeme altyapısı"
      ]
    },
    {
      id: "gumus-pembe-markiz",
      sku: "KGL-GPM-01",
      slug: "gumus-pembe-markiz-kugu-kolye",
      name: "Gümüş Renk Pembe Markiz Kuğu Kolye",
      shortName: "Pembe Markiz Kuğu",
      subtitle: "Gümüş Renk Zincir • Pembe Markiz Zirkon Kanat Detaylı",
      category: "gumus",
      mainCategory: "kugulu-kolye",
      stoneFilter: "pembe",
      metal: "Gümüş Renk Kaplama",
      stoneColor: "Pembe & Kristal Zirkon",
      swatchHex: "#E8A7C8",
      price: 499,
      oldPrice: 599,
      discountPercent: 17,
      stock: 15,
      inStock: true,
      published: true,
      badge: "Özel Tasarım",
      shopierUrl: "https://www.shopier.com/kugulutaki/51622761",
      videos: [
        "/public/videos/pembe-markiz.mp4"
      ],
      seoTitle: "Gümüş Renk Pembe Markiz Kuğu Kolye Fiyatı ve Özellikleri | Kuğulu Takı",
      seoDescription:
        "Gümüş pembe markiz taşlı özel tasarım kuğulu kolye. LED ışıklı siyah kadife kutu ve özel hediye not kartı dahil 499 TL. Shopier güvencesiyle hemen satın al.",
      images: [
        "/public/images/silver-pink-studio.jpg",
        "/public/images/silver-pink-box.jpg",
        "/public/images/silver-pink-hand.jpg",
        "/public/images/silver-pink-note.jpg"
      ],
      imageAlts: [
        "Gümüş Renk Pembe Markiz Kuğu Kolye - siyah kadife kutuda stüdyo çekimi",
        "Gümüş Renk Pembe Markiz Kuğu Kolye - LED ışıklı siyah kadife hediye kutusunda",
        "Gümüş Renk Pembe Markiz Kuğu Kolye - elde tutulan LED ışıklı kutu görünümü",
        "Gümüş Renk Pembe Markiz Kuğu Kolye - özel hediye not kartı ve ışıklı kutu sunumu"
      ],
      description:
        "Işığı her açıdan yakalayan pembe markiz kesim zirkon taşların zarif kuğu silüetiyle buluştuğu özel tasarım kuğulu kolye. Açıldığı anda parlayan siyah LED ışıklı kadife kutusu ve kişiselleştirilebilir hediye not kartı ile birlikte gönderilir.",
      highlights: [
        "Açıldığı an parlayan LED ışıklı siyah kadife kutu ücretsiz dahil",
        "Özel tasarım kişiselleştirilebilir hediye not kartı ücretsiz dahil",
        "Yüksek ışıltılı markiz kesim zirkon taşlar",
        "45 cm zarif gümüş tonlu zincir",
        "Shopier 256-Bit SSL güvenli ödeme altyapısı"
      ]
    },
    {
      id: "gumus-kristal-beyaz",
      sku: "KGL-GKB-02",
      slug: "gumus-kristal-beyaz-kugu-kolye",
      name: "Gümüş Renk Kristal Beyaz Kuğu Kolye",
      shortName: "Kristal Beyaz Kuğu",
      subtitle: "Gümüş Renk Zincir • Saf Kristal Beyaz Markiz Taşlı",
      category: "gumus",
      mainCategory: "kugulu-kolye",
      stoneFilter: "beyaz",
      metal: "Gümüş Renk Kaplama",
      stoneColor: "Saf Kristal Beyaz",
      swatchHex: "#E6E9EF",
      price: 499,
      oldPrice: 599,
      discountPercent: 17,
      stock: 15,
      inStock: true,
      published: true,
      badge: "Zamansız Klasik",
      shopierUrl: "https://www.shopier.com/kugulutaki/51622783",
      videos: [
        "/public/videos/kristal-beyaz.mp4"
      ],
      seoTitle: "Gümüş Renk Kristal Beyaz Kuğu Kolye Fiyatı ve Özellikleri | Kuğulu Takı",
      seoDescription:
        "Saf kristal beyaz markiz taşlı gümüş kuğulu kolye. LED ışıklı siyah kadife kutu ve hediye not kartı dahil 499 TL. Shopier güvenli ödeme ile hemen sipariş ver.",
      images: [
        "/public/images/silver-white-studio.jpg",
        "/public/images/silver-white-box.jpg",
        "/public/images/silver-white-hand.jpg",
        "/public/images/silver-white-note.jpg"
      ],
      imageAlts: [
        "Gümüş Renk Kristal Beyaz Kuğu Kolye - siyah kadife kutuda stüdyo çekimi",
        "Gümüş Renk Kristal Beyaz Kuğu Kolye - LED ışıklı siyah kadife hediye kutusunda",
        "Gümüş Renk Kristal Beyaz Kuğu Kolye - elde tutulan LED ışıklı kutu görünümü",
        "Gümüş Renk Kristal Beyaz Kuğu Kolye - özel hediye not kartı ve ışıklı kutu sunumu"
      ],
      description:
        "Berrak kristal beyaz markiz taşlarla işlenmiş, hem günlük kombinlere hem de özel davetlere zarif bir parıltı katan zamansız kuğulu kolye modeli. LED ışıklı kutusu açıldığı an şık bir hediye sunumu sağlar.",
      highlights: [
        "Açıldığı an parlayan LED ışıklı siyah kadife kutu ücretsiz dahil",
        "Özel tasarım kişiselleştirilebilir hediye not kartı ücretsiz dahil",
        "Berrak şeffaf markiz kesim zirkon taşlar",
        "45 cm parlak gümüş tonlu ince zincir",
        "Shopier 256-Bit SSL güvenli ödeme altyapısı"
      ]
    },
    {
      id: "gumus-pembe-damla",
      sku: "KGL-GPD-03",
      slug: "gumus-pembe-damla-kugu-kolye",
      name: "Gümüş Renk Pembe Damla Taşlı Kuğu Kolye",
      shortName: "Pembe Damla Kuğu",
      subtitle: "Gümüş Renk Zincir • İkili Kare & Damla Pembe Kristal",
      category: "gumus",
      mainCategory: "kugulu-kolye",
      stoneFilter: "pembe",
      metal: "Gümüş Renk Kaplama",
      stoneColor: "Pembe Damla & Beyaz Taş",
      swatchHex: "#DF92BA",
      price: 499,
      oldPrice: 599,
      discountPercent: 17,
      stock: 12,
      inStock: true,
      published: true,
      badge: "Damla Kesim",
      shopierUrl: "https://www.shopier.com/kugulutaki/51622806",
      seoTitle: "Gümüş Renk Pembe Damla Taşlı Kuğu Kolye Fiyatı | Kuğulu Takı",
      seoDescription:
        "İkili kare taş ve pembe damla kristalli özel tasarım kuğulu kolye. LED ışıklı kadife kutu ve not kartı dahil 499 TL. Shopier güvencesiyle satın al.",
      images: [
        "/public/images/silver-drop-studio.jpg",
        "/public/images/silver-drop-box.jpg",
        "/public/images/silver-drop-hand.jpg",
        "/public/images/silver-drop-note.jpg"
      ],
      imageAlts: [
        "Gümüş Renk Pembe Damla Taşlı Kuğu Kolye - siyah kadife kutuda stüdyo çekimi",
        "Gümüş Renk Pembe Damla Taşlı Kuğu Kolye - LED ışıklı siyah kadife kutuda",
        "Gümüş Renk Pembe Damla Taşlı Kuğu Kolye - elde tutulan LED ışıklı kutu görünümü",
        "Gümüş Renk Pembe Damla Taşlı Kuğu Kolye - özel hediye not kartlı kutu sunumu"
      ],
      description:
        "Kuğu gövdesindeki göz alıcı damla kesim pembe kristal ve zincir birleşimindeki ikili kare taş detayıyla modern takı estetiğini yansıtan özel seri kuğu kolye. LED ışıklı kutu ve hediye not kartı ile hazır gönderilir.",
      highlights: [
        "Açıldığı an parlayan LED ışıklı siyah kadife kutu ücretsiz dahil",
        "Özel tasarım kişiselleştirilebilir hediye not kartı ücretsiz dahil",
        "İkili kare taş + pembe damla kristal odak noktası",
        "45 cm zarif gümüş tonlu zincir",
        "Shopier 256-Bit SSL güvenli ödeme altyapısı"
      ]
    },
    {
      id: "gold-lila-markiz",
      sku: "KGL-GLM-04",
      slug: "gold-lila-markiz-kugu-kolye",
      name: "Gold Lila Markiz Kuğu Kolye",
      shortName: "Gold Lila Kuğu",
      subtitle: "Altın Renk Zincir • Lila-Pembe Markiz Zirkon Kanat",
      category: "gold",
      mainCategory: "kugulu-kolye",
      stoneFilter: "pembe",
      metal: "Gold Renk Kaplama",
      stoneColor: "Lila & Pembe Markiz",
      swatchHex: "#C9A45C",
      price: 499,
      oldPrice: 599,
      discountPercent: 17,
      stock: 15,
      inStock: true,
      published: true,
      badge: "Gold Seri",
      shopierUrl: "https://www.shopier.com/kugulutaki/51622819",
      seoTitle: "Gold Lila Markiz Kuğu Kolye Fiyatı ve Özellikleri | Kuğulu Takı",
      seoDescription:
        "Altın renk zincirli lila-pembe markiz taşlı gold kuğulu kolye. LED ışıklı siyah kadife kutu ve hediye not kartı dahil 499 TL. Shopier güvencesiyle hemen al.",
      images: [
        "/public/images/gold-lilac-studio.jpg",
        "/public/images/gold-lilac-box.jpg",
        "/public/images/gold-lilac-note.jpg"
      ],
      imageAlts: [
        "Gold Lila Markiz Kuğu Kolye - siyah kadife kutuda stüdyo çekimi",
        "Gold Lila Markiz Kuğu Kolye - LED ışıklı siyah kadife kutuda görünümü",
        "Gold Lila Markiz Kuğu Kolye - özel hediye not kartı ve ışıklı kutu sunumu"
      ],
      description:
        "Sıcak altın rengi kaplamanın asil duruşunu romantik lila-pembe markiz taşların ışıltısıyla birleştiren özel tasarım kuğu kolye. Siyah kadife LED kutunun ışığı altında etkileyici bir hediye deneyimi sunar.",
      highlights: [
        "Açıldığı an parlayan LED ışıklı siyah kadife kutu ücretsiz dahil",
        "Özel tasarım kişiselleştirilebilir hediye not kartı ücretsiz dahil",
        "Sıcak altın tonlu kaplama & lila markiz taşlar",
        "45 cm altın renk zarif halka zincir",
        "Shopier 256-Bit SSL güvenli ödeme altyapısı"
      ]
    },
    {
      id: "gold-pembe-markiz",
      sku: "KGL-GPM-06",
      slug: "gold-pembe-markiz-kugu-kolye",
      name: "Gold Pembe Markiz Kuğu Kolye",
      shortName: "Gold Pembe Markiz",
      subtitle: "Altın Renk Zincir • Pembe & Şampanya Markiz Zirkon",
      category: "gold",
      mainCategory: "kugulu-kolye",
      stoneFilter: "pembe",
      metal: "Gold Renk Kaplama",
      stoneColor: "Pembe & Şampanya Markiz",
      swatchHex: "#E3A6B8",
      price: 499,
      oldPrice: 599,
      discountPercent: 17,
      stock: 15,
      inStock: true,
      published: true,
      badge: "Yeni Seri",
      shopierUrl: "https://www.shopier.com/kugulutaki/51622905",
      seoTitle: "Gold Pembe Markiz Kuğu Kolye Fiyatı | Kuğulu Takı",
      seoDescription:
        "Altın renk kaplama ve pembe-şampanya markiz taşlı gold kuğu kolye. LED ışıklı siyah kadife kutu ve özel hediye not kartı dahil 499 TL.",
      images: [
        "/public/images/p51622905-1.jpg",
        "/public/images/p51622905-2.jpg",
        "/public/images/p51622905-3.jpg",
        "/public/images/p51622905-4.jpg"
      ],
      imageAlts: [
        "Gold Pembe Markiz Kuğu Kolye - siyah kadife kutuda stüdyo çekimi",
        "Gold Pembe Markiz Kuğu Kolye - yakından taş detayı",
        "Gold Pembe Markiz Kuğu Kolye - LED ışıklı kadife kutuda",
        "Gold Pembe Markiz Kuğu Kolye - hediye not kartı sunumu"
      ],
      description:
        "Sıcak altın renk kaplama zinciri ve pembe-şampanya tonlu markiz kesim zirkon kanatlarıyla romantik bir ışıltı sunan gold kuğu kolye modeli. LED ışıklı siyah kadife kutu ve kişisel hediye not kartıyla birlikte gönderilir.",
      highlights: [
        "Açıldığı an parlayan LED ışıklı siyah kadife kutu ücretsiz dahil",
        "Özel tasarım kişiselleştirilebilir hediye not kartı ücretsiz dahil",
        "Pembe ve şampanya tonlu markiz kesim zirkon taşlar",
        "45 cm altın renk kaplama zincir",
        "Shopier 256-Bit SSL güvenli ödeme altyapısı"
      ]
    },
    {
      id: "gold-kristal-beyaz-markiz",
      sku: "KGL-GKB-07",
      slug: "gold-kristal-beyaz-markiz-kugu-kolye",
      name: "Gold Kristal Beyaz Markiz Kuğu Kolye",
      shortName: "Gold Beyaz Markiz",
      subtitle: "Altın Renk Zincir • Saf Kristal Beyaz Markiz Kanat",
      category: "gold",
      mainCategory: "kugulu-kolye",
      stoneFilter: "beyaz",
      metal: "Gold Renk Kaplama",
      stoneColor: "Saf Kristal Beyaz Markiz",
      swatchHex: "#E7CFA0",
      price: 499,
      oldPrice: 599,
      discountPercent: 17,
      stock: 15,
      inStock: true,
      published: true,
      badge: "Yeni Seri",
      shopierUrl: "https://www.shopier.com/kugulutaki/53894088",
      videos: [
        "/public/videos/gold-beyaz.mp4"
      ],
      seoTitle: "Gold Kristal Beyaz Markiz Kuğu Kolye | Kuğulu Takı",
      seoDescription:
        "Altın renk kaplama ve berrak kristal beyaz markiz taşlı gold kuğulu kolye. LED ışıklı kadife kutu ve not kartı dahil 499 TL.",
      images: [
        "/public/images/p53894088-1.jpg",
        "/public/images/p53894088-2.jpg",
        "/public/images/p53894088-3.jpg",
        "/public/images/p53894088-4.jpg"
      ],
      imageAlts: [
        "Gold Kristal Beyaz Markiz Kuğu Kolye - siyah kadife kutuda stüdyo çekimi",
        "Gold Kristal Beyaz Markiz Kuğu Kolye - yakından görünüm",
        "Gold Kristal Beyaz Markiz Kuğu Kolye - LED ışıklı kutu sunumu",
        "Gold Kristal Beyaz Markiz Kuğu Kolye - hediye not kartlı sunum"
      ],
      description:
        "Altın renk kaplamanın sıcak parlaklığını berrak kristal beyaz markiz zirkon taşlarla buluşturan zamansız gold kuğulu kolye. Hem günlük kombinlerde hem özel gecelerde göz alıcı bir duruş sunar; LED ışıklı kadife kutu ve not kartı dahildir.",
      highlights: [
        "Açıldığı an parlayan LED ışıklı siyah kadife kutu ücretsiz dahil",
        "Özel tasarım kişiselleştirilebilir hediye not kartı ücretsiz dahil",
        "Berrak kristal beyaz markiz kesim taşlar",
        "45 cm altın renk kaplama halka zincir",
        "Shopier 256-Bit SSL güvenli ödeme altyapısı"
      ]
    },
    {
      id: "gumus-beyaz-pembe-markiz",
      sku: "KGL-GBP-08",
      slug: "gumus-beyaz-pembe-markiz-kugu-kolye",
      name: "Gümüş Renk Beyaz & Pembe Markiz Kuğu Kolye",
      shortName: "Beyaz & Pembe Markiz",
      subtitle: "Gümüş Renk Zincir • İki Renk Beyaz & Pembe Markiz",
      category: "gumus",
      mainCategory: "kugulu-kolye",
      stoneFilter: "pembe",
      metal: "Gümüş Renk Kaplama",
      stoneColor: "Kristal Beyaz & Pembe Markiz",
      swatchHex: "#F1B7CE",
      price: 499,
      oldPrice: 599,
      discountPercent: 17,
      stock: 15,
      inStock: true,
      published: true,
      badge: "Yeni Seri",
      shopierUrl: "https://www.shopier.com/kugulutaki/53893616",
      videos: [
        "/public/videos/beyaz-pembe.mp4"
      ],
      seoTitle: "Gümüş Renk Beyaz ve Pembe Markiz Kuğu Kolye | Kuğulu Takı",
      seoDescription:
        "Kristal beyaz ve pembe çift tonlu markiz zirkon taşlı gümüş kuğu kolye. LED ışıklı kadife kutu ve özel not kartı (Ücretsiz) dahil 499 TL.",
      images: [
        "/public/images/p53893616-1.jpg",
        "/public/images/p53893616-2.jpg",
        "/public/images/p53893616-3.jpg",
        "/public/images/p53893616-4.jpg",
        "/public/images/p53893616-5.jpg"
      ],
      imageAlts: [
        "Gümüş Renk Beyaz ve Pembe Markiz Kuğu Kolye - siyah kadife kutuda stüdyo çekimi",
        "Gümüş Renk Beyaz ve Pembe Markiz Kuğu Kolye - taş geçiş detayı",
        "Gümüş Renk Beyaz ve Pembe Markiz Kuğu Kolye - LED ışıklı kutuda",
        "Gümüş Renk Beyaz ve Pembe Markiz Kuğu Kolye - hediye sunumu",
        "Gümüş Renk Beyaz ve Pembe Markiz Kuğu Kolye - not kartlı görünüm"
      ],
      description:
        "Kristal beyazdan zarif pembeye geçiş yapan iki renkli markiz zirkon taşlı özel tasarım gümüş renk kuğu kolye. Işıltılı pullu gümüş tonlu zinciri, LED ışıklı siyah kadife kutusu ve özel hediye not kartı (Ücretsiz)yla gönderilir.",
      highlights: [
        "Açıldığı an parlayan LED ışıklı siyah kadife kutu ücretsiz dahil",
        "Özel tasarım kişiselleştirilebilir hediye not kartı ücretsiz dahil",
        "Beyaz ve pembe çift tonlu markiz zirkon kanat",
        "45 cm ışıltılı gümüş tonlu zincir",
        "Shopier 256-Bit SSL güvenli ödeme altyapısı"
      ]
    },
    {
      id: "gold-pembe-damla",
      sku: "KGL-GPD-09",
      slug: "gold-pembe-damla-kugu-kolye",
      name: "Gold Pembe Damla Taşlı Kuğu Kolye",
      shortName: "Gold Pembe Damla",
      subtitle: "Altın Renk Zincir • Pembe Damla & Pave Zirkon Çerçeve",
      category: "gold",
      mainCategory: "kugulu-kolye",
      stoneFilter: "pembe",
      metal: "Gold Renk Kaplama",
      stoneColor: "Pembe Damla & Beyaz Zirkon",
      swatchHex: "#E88DAE",
      price: 499,
      oldPrice: 599,
      discountPercent: 17,
      stock: 15,
      inStock: true,
      published: true,
      badge: "Yeni Seri",
      shopierUrl: "https://www.shopier.com/kugulutaki/53894158",
      seoTitle: "Gold Pembe Damla Taşlı Kuğu Kolye | Kuğulu Takı",
      seoDescription:
        "Beyaz zirkon çevreli pembe damla taşlı altın renk kaplama gold kuğulu kolye. LED ışıklı siyah kadife kutu ve not kartı dahil 499 TL.",
      images: [
        "/public/images/p53894158-1.jpg",
        "/public/images/p53894158-2.jpg",
        "/public/images/p53894158-3.jpg",
        "/public/images/p53894158-4.jpg"
      ],
      imageAlts: [
        "Gold Pembe Damla Taşlı Kuğu Kolye - siyah kadife kutuda stüdyo çekimi",
        "Gold Pembe Damla Taşlı Kuğu Kolye - yakından görünüm",
        "Gold Pembe Damla Taşlı Kuğu Kolye - LED ışıklı kadife kutuda",
        "Gold Pembe Damla Taşlı Kuğu Kolye - özel hediye not kartı sunumu"
      ],
      description:
        "Beyaz zirkon taşlarla çevrili altın renk kuğu çerçevesinin merkezinde parlayan pembe damla kristal detayıyla zarif ve minimal bir duruş sunan gold kuğu kolye. LED ışıklı siyah kadife kutu ve özel not kartı (Ücretsiz) dahildir.",
      highlights: [
        "Açıldığı an parlayan LED ışıklı siyah kadife kutu ücretsiz dahil",
        "Özel tasarım kişiselleştirilebilir hediye not kartı ücretsiz dahil",
        "Merkezde pembe damla taş + beyaz zirkon çevre",
        "45 cm altın renk kaplama halka zincir",
        "Shopier 256-Bit SSL güvenli ödeme altyapısı"
      ]
    }
  ],
  categories: [
    { id: "kugulu-kolye", name: "Kuğulu Kolye", slug: "/kugulu-kolye.html", active: true, order: 1 }
  ],
  homepage: {
    eyebrow: "KUĞULU TAKI",
    titleWhite: "Zarafetin En",
    titleGold: "Işıltılı Hali",
    description:
      "Markiz kesim yüksek ışıltılı kuğu kolyeler — LED ışıklı siyah kadife kutu ve özel hediye not kartı dahil.",
    ctaText: "Koleksiyonu Keşfet",
    heroDesktopImage: "/public/images/hero-swan-editorial.jpg",
    heroMobileImage: "/public/images/hero-swan-mobile.jpg",
    collectionTitle: "Kuğu Kolyeler"
  },
  seo: {
    homeTitle: "Kuğulu Kolye Modelleri ve Premium Hediye Kutusu | Kuğulu Takı",
    homeDescription:
      "Kuğulu Takı ile zarafeti keşfet. Özel tasarım kuğu kolyeler, zirkon taşlı gümüş ve gold modeller, şık hediye seçenekleri ve özel kutular.",
    primaryKeyword: "Kuğulu Kolye",
    ogImage: "https://www.kugulutaki.com/public/images/kugulu-kolye-koleksiyon-vitrin.jpg"
  },
  media: [
    { id: "m1", name: "Google Vitrin (3 Kolye)", url: "/public/images/kugulu-kolye-koleksiyon-vitrin.jpg" },
    { id: "m2", name: "Pembe Markiz Stüdyo", url: "/public/images/silver-pink-studio.jpg" },
    { id: "m3", name: "Kristal Beyaz Stüdyo", url: "/public/images/silver-white-studio.jpg" },
    { id: "m4", name: "Pembe Damla Stüdyo", url: "/public/images/silver-drop-studio.jpg" },
    { id: "m5", name: "Gold Lila Stüdyo", url: "/public/images/gold-lilac-studio.jpg" },
    { id: "m6", name: "Ana Ekran Kuğu (Masaüstü)", url: "/public/images/hero-swan-editorial.jpg" },
    { id: "m7", name: "Ana Ekran Kuğu (Mobil)", url: "/public/images/hero-swan-mobile.jpg" },
    { id: "m8", name: "Kuğulu Takı Logo", url: "/public/images/logo.jpg?v=10" }
  ],
  pages: {
    meaningTitle: "Kuğu Kolyesinin Anlamı Nedir?",
    meaningLead:
      "Zarafetin, ömür boyu süren sadakatin ve saf sevginin takı dünyasındaki en özel sembolü: kuğulu kolye anlamı ve hediye rehberi."
  },
  settings: {
    brandName: "Kuğulu Takı",
    shopierStoreUrl: "https://www.shopier.com/kugulutaki",
    instagramHandle: "@kugulutaki",
    instagramUrl: "https://www.instagram.com/kugulutaki/",
    tiktokUrl: "",
    whatsappNumber: "",
    ga4MeasurementId: "GTM-KQG8GFLL"
  }
};

export async function loadCmsState() {
  if (!isRedisConfigured()) {
    return structuredClone(DEFAULT_CMS_STATE);
  }
  try {
    const res = await redisPipeline([["GET", CMS_KEY]]);
    const raw = res?.[0]?.result;
    if (!raw) return structuredClone(DEFAULT_CMS_STATE);
    const parsed = JSON.parse(raw);
    const alreadyMigrated = parsed.priceMigrationV3 === true;
    const savedProducts = (Array.isArray(parsed.products) ? parsed.products : []).map((p) =>
      !alreadyMigrated && !p.adminEdited && (p.price === 299 || p.price === 449)
        ? { ...p, price: 499, oldPrice: 599, discountPercent: 17 }
        : p
    );
    const savedIds = new Set(savedProducts.map((p) => p.id));
    const deletedIds = new Set(Array.isArray(parsed.deletedProductIds) ? parsed.deletedProductIds : []);
    const newDefaults = DEFAULT_CMS_STATE.products.filter((p) => !savedIds.has(p.id) && !deletedIds.has(p.id));
    const mergedProducts = savedProducts.length > 0 ? [...savedProducts, ...newDefaults] : structuredClone(DEFAULT_CMS_STATE.products);
    const defaultVideosById = new Map(
      DEFAULT_CMS_STATE.products.map((p) => [p.id, Array.isArray(p.videos) ? p.videos : []])
    );
    const productsWithVideos = mergedProducts.map((p) => ({
      ...p,
      videos: Array.isArray(p.videos) && p.videos.length ? p.videos : (defaultVideosById.get(p.id) || [])
    }));
    const flagshipIdx = productsWithVideos.findIndex((p) => p.id === "siyah-beyaz-cift-kugu");
    if (flagshipIdx > 0 && !alreadyMigrated) {
      const [flagship] = productsWithVideos.splice(flagshipIdx, 1);
      if (flagship.badge === "Yeni Seri") flagship.badge = "Amiral Seri • Sertifikalı";
      productsWithVideos.unshift(flagship);
    }
    return {
      ...structuredClone(DEFAULT_CMS_STATE),
      ...parsed,
      priceMigrationV3: true,
      deletedProductIds: Array.from(deletedIds),
      products: productsWithVideos,
      homepage: { ...DEFAULT_CMS_STATE.homepage, ...(parsed.homepage || {}) },
      seo: { ...DEFAULT_CMS_STATE.seo, ...(parsed.seo || {}) },
      pages: { ...DEFAULT_CMS_STATE.pages, ...(parsed.pages || {}) },
      settings: { ...DEFAULT_CMS_STATE.settings, ...(parsed.settings || {}) }
    };
  } catch {
    return structuredClone(DEFAULT_CMS_STATE);
  }
}

export async function saveCmsState(state) {
  if (!isRedisConfigured()) {
    throw new Error("Redis veritabanı bağlı değil.");
  }
  const serialized = JSON.stringify(state);
  await redisPipeline([["SET", CMS_KEY, serialized]]);
  return true;
}
