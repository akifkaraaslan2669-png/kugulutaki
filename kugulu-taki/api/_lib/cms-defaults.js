import { isRedisConfigured, redisPipeline } from "./store.js";

const CMS_KEY = "kgl:cms:state:v1";

export const DEFAULT_CMS_STATE = {
  products: [
    {
      id: "gumus-pembe-markiz",
      sku: "KGL-GPM-01",
      slug: "gumus-pembe-markiz-kugu-kolye",
      name: "Gümüş Pembe Markiz Kuğu Kolye",
      shortName: "Pembe Markiz Kuğu",
      subtitle: "Gümüş Renk Zincir • Pembe Markiz Zirkon Kanat Detaylı",
      category: "gumus",
      mainCategory: "kugulu-kolye",
      stoneFilter: "pembe",
      metal: "Gümüş Kaplama",
      stoneColor: "Pembe & Kristal Zirkon",
      swatchHex: "#E8A7C8",
      price: 449,
      oldPrice: 549,
      discountPercent: 18,
      stock: 15,
      inStock: true,
      published: true,
      badge: "Özel Tasarım",
      shopierUrl: "https://www.shopier.com/kugulutaki/51622761",
      seoTitle: "Gümüş Pembe Markiz Kuğu Kolye Fiyatı ve Özellikleri | Kuğulu Takı",
      seoDescription:
        "Gümüş pembe markiz taşlı özel tasarım kuğulu kolye. LED ışıklı siyah kadife kutu ve ücretsiz hediye not kartı dahil 449 TL. Shopier güvencesiyle hemen satın al.",
      images: [
        "/public/images/silver-pink-studio.jpg",
        "/public/images/silver-pink-box.jpg",
        "/public/images/silver-pink-hand.jpg",
        "/public/images/silver-pink-note.jpg"
      ],
      imageAlts: [
        "Gümüş Pembe Markiz Kuğu Kolye - siyah kadife kutuda stüdyo çekimi",
        "Gümüş Pembe Markiz Kuğu Kolye - LED ışıklı siyah kadife hediye kutusunda",
        "Gümüş Pembe Markiz Kuğu Kolye - elde tutulan LED ışıklı kutu görünümü",
        "Gümüş Pembe Markiz Kuğu Kolye - özel hediye not kartı ve ışıklı kutu sunumu"
      ],
      description:
        "Işığı her açıdan yakalayan pembe markiz kesim zirkon taşların zarif kuğu silüetiyle buluştuğu özel tasarım kuğulu kolye. Açıldığı anda parlayan siyah LED ışıklı kadife kutusu ve kişiselleştirilebilir hediye not kartı ile birlikte gönderilir.",
      highlights: [
        "LED ışıklı siyah kadife hediye kutusu fiyata dahil",
        "Ücretsiz özel tasarım hediye not kartı dahil",
        "Yüksek ışıltılı markiz kesim zirkon taşlar",
        "45 cm zarif gümüş tonlu zincir",
        "Shopier 256-Bit SSL güvenli ödeme altyapısı"
      ]
    },
    {
      id: "gumus-kristal-beyaz",
      sku: "KGL-GKB-02",
      slug: "gumus-kristal-beyaz-kugu-kolye",
      name: "Gümüş Kristal Beyaz Kuğu Kolye",
      shortName: "Kristal Beyaz Kuğu",
      subtitle: "Gümüş Renk Zincir • Saf Kristal Beyaz Markiz Taşlı",
      category: "gumus",
      mainCategory: "kugulu-kolye",
      stoneFilter: "beyaz",
      metal: "Gümüş Kaplama",
      stoneColor: "Saf Kristal Beyaz",
      swatchHex: "#E6E9EF",
      price: 449,
      oldPrice: 549,
      discountPercent: 18,
      stock: 15,
      inStock: true,
      published: true,
      badge: "Zamansız Klasik",
      shopierUrl: "https://www.shopier.com/kugulutaki/51622783",
      seoTitle: "Gümüş Kristal Beyaz Kuğu Kolye Fiyatı ve Özellikleri | Kuğulu Takı",
      seoDescription:
        "Saf kristal beyaz markiz taşlı gümüş kuğulu kolye. LED ışıklı siyah kadife kutu ve hediye not kartı dahil 449 TL. Shopier güvenli ödeme ile hemen sipariş ver.",
      images: [
        "/public/images/silver-white-studio.jpg",
        "/public/images/silver-white-box.jpg",
        "/public/images/silver-white-hand.jpg",
        "/public/images/silver-white-note.jpg"
      ],
      imageAlts: [
        "Gümüş Kristal Beyaz Kuğu Kolye - siyah kadife kutuda stüdyo çekimi",
        "Gümüş Kristal Beyaz Kuğu Kolye - LED ışıklı siyah kadife hediye kutusunda",
        "Gümüş Kristal Beyaz Kuğu Kolye - elde tutulan LED ışıklı kutu görünümü",
        "Gümüş Kristal Beyaz Kuğu Kolye - özel hediye not kartı ve ışıklı kutu sunumu"
      ],
      description:
        "Berrak kristal beyaz markiz taşlarla işlenmiş, hem günlük kombinlere hem de özel davetlere zarif bir parıltı katan zamansız kuğulu kolye modeli. LED ışıklı kutusu açıldığı an şık bir hediye sunumu sağlar.",
      highlights: [
        "LED ışıklı siyah kadife hediye kutusu fiyata dahil",
        "Ücretsiz özel tasarım hediye not kartı dahil",
        "Berrak şeffaf markiz kesim zirkon taşlar",
        "45 cm parlak gümüş tonlu ince zincir",
        "Shopier 256-Bit SSL güvenli ödeme altyapısı"
      ]
    },
    {
      id: "gumus-pembe-damla",
      sku: "KGL-GPD-03",
      slug: "gumus-pembe-damla-kugu-kolye",
      name: "Gümüş Pembe Damla Taşlı Kuğu Kolye",
      shortName: "Pembe Damla Kuğu",
      subtitle: "Gümüş Renk Zincir • İkili Kare & Damla Pembe Kristal",
      category: "gumus",
      mainCategory: "kugulu-kolye",
      stoneFilter: "pembe",
      metal: "Gümüş Kaplama",
      stoneColor: "Pembe Damla & Beyaz Taş",
      swatchHex: "#DF92BA",
      price: 449,
      oldPrice: 549,
      discountPercent: 18,
      stock: 12,
      inStock: true,
      published: true,
      badge: "Damla Kesim",
      shopierUrl: "https://www.shopier.com/kugulutaki/51622806",
      seoTitle: "Gümüş Pembe Damla Taşlı Kuğu Kolye Fiyatı | Kuğulu Takı",
      seoDescription:
        "İkili kare taş ve pembe damla kristalli özel tasarım kuğulu kolye. LED ışıklı kadife kutu ve not kartı dahil 449 TL. Shopier güvencesiyle satın al.",
      images: [
        "/public/images/silver-drop-studio.jpg",
        "/public/images/silver-drop-box.jpg",
        "/public/images/silver-drop-hand.jpg",
        "/public/images/silver-drop-note.jpg"
      ],
      imageAlts: [
        "Gümüş Pembe Damla Taşlı Kuğu Kolye - siyah kadife kutuda stüdyo çekimi",
        "Gümüş Pembe Damla Taşlı Kuğu Kolye - LED ışıklı siyah kadife kutuda",
        "Gümüş Pembe Damla Taşlı Kuğu Kolye - elde tutulan LED ışıklı kutu görünümü",
        "Gümüş Pembe Damla Taşlı Kuğu Kolye - özel hediye not kartlı kutu sunumu"
      ],
      description:
        "Kuğu gövdesindeki göz alıcı damla kesim pembe kristal ve zincir birleşimindeki ikili kare taş detayıyla modern takı estetiğini yansıtan özel seri kuğu kolye. LED ışıklı kutu ve hediye not kartı ile hazır gönderilir.",
      highlights: [
        "LED ışıklı siyah kadife hediye kutusu fiyata dahil",
        "Ücretsiz özel tasarım hediye not kartı dahil",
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
      metal: "Gold (Altın) Kaplama",
      stoneColor: "Lila & Pembe Markiz",
      swatchHex: "#C9A45C",
      price: 449,
      oldPrice: 549,
      discountPercent: 18,
      stock: 15,
      inStock: true,
      published: true,
      badge: "Gold Seri",
      shopierUrl: "https://www.shopier.com/kugulutaki/51622819",
      seoTitle: "Gold Lila Markiz Kuğu Kolye Fiyatı ve Özellikleri | Kuğulu Takı",
      seoDescription:
        "Altın renk zincirli lila-pembe markiz taşlı gold kuğulu kolye. LED ışıklı siyah kadife kutu ve hediye not kartı dahil 449 TL. Shopier güvencesiyle hemen al.",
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
        "LED ışıklı siyah kadife hediye kutusu fiyata dahil",
        "Ücretsiz özel tasarım hediye not kartı dahil",
        "Sıcak altın tonlu kaplama & lila markiz taşlar",
        "45 cm altın renk zarif halka zincir",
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
    homeTitle: "Kuğulu Takı | Kuğu Kolye Modelleri ve Özel Tasarımlar",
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
    { id: "m8", name: "Kuğulu Takı Logo", url: "/public/images/logo.jpg?v=3" }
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
    return {
      ...structuredClone(DEFAULT_CMS_STATE),
      ...parsed,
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
