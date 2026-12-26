import { loadCmsState } from "./_lib/cms-defaults.js";
import { publicProducts } from "./_lib/public-text.js";

const SITE = "https://www.kugulutaki.com";

export const SEO_CATEGORIES = {
  "gold-kugu-kolyeler": {
    slug: "gold-kugu-kolyeler",
    name: "Gold Kuğu Kolyeler",
    h1: "Gold Kuğu Kolye Modelleri",
    seoTitle: "Gold Kuğu Kolye Modelleri ve Fiyatları | Kuğulu Takı",
    seoDescription:
      "Altın renk kaplama gold kuğulu kolye modelleri. Işıltılı taşlı gold kuğu kolyeler LED ışıklı kadife kutu ve özel hediye not kartı (Ücretsiz)yla 499 TL.",
    lead: "Sıcak altın tonlu kaplamanın zarif kuğu formuyla buluştuğu gold kuğulu kolye modelleri — LED ışıklı siyah kadife kutu ve özel hediye not kartı dahil.",
    ogImage: "/public/images/gold-lilac-studio.jpg",
    introHeading: "Altın Renk (Gold) Kaplama Kuğulu Kolye Özellikleri",
    introHtml:
      "<p><strong>Gold kuğulu kolye</strong> tasarımlarımız, sıcak altın renkli kaplama zincir ve yüksek ışıltılı taş detaylarıyla hem günlük kombinlerde hem de özel davetlerde öne çıkar. Ürünlerimiz <strong>altın renk kaplama</strong> olup gerçek maden altın değildir; bu sayede ulaşılabilir fiyatla şık bir hediye sunumu sağlar.</p><p>Her gold kuğu kolye siparişi, kapağı açıldığında kolyeyi aydınlatan <strong>LED ışıklı siyah kadife kutu</strong> ve dilediğiniz mesajı ekleyebileceğiniz <strong>özel hediye not kartı (Ücretsiz)</strong> ile birlikte Shopier güvencesiyle gönderilir.</p>",
    filter: (p) => p.category === "gold"
  },
  "gumus-kugu-kolyeler": {
    slug: "gumus-kugu-kolyeler",
    name: "Gümüş Renk Kuğu Kolyeler",
    h1: "Gümüş Renk Kuğu Kolye Modelleri",
    seoTitle: "Gümüş Renk Kuğu Kolye Modelleri ve Fiyatları | Kuğulu Takı",
    seoDescription:
      "Parlak gümüş renk kaplama taşlı kuğulu kolye modelleri: pembe markiz, kristal beyaz, siyah-beyaz çift kuğu ve pembe damla kolyeler LED kutu dahil 499 TL.",
    lead: "Parlak gümüş renk kaplama zincir ve ışıltılı taş detaylarıyla zamansız bir duruş sunan gümüş renk kuğulu kolye koleksiyonunu keşfedin.",
    ogImage: "/public/images/silver-white-studio.jpg",
    introHeading: "Gümüş Renk Kaplama Kuğulu Kolye Tasarımları",
    introHtml:
      "<p><strong>Gümüş renk kuğulu kolye</strong> modellerimiz, parlak <strong>gümüş renk kaplama</strong> (gerçek 925 ayar gümüş değildir) ve 45 cm zarif zincir yapısıyla boyunda hafif ve dengeli bir duruş sergiler. Pembe markiz, saf kristal beyaz, siyah-beyaz çift kuğu ve pembe damla kesim taş seçenekleriyle farklı tarzlara hitap eder.</p><p>Günlük kullanımda sade bir şıklık, doğum günü ve yıldönümü gibi özel günlerde ise LED ışıklı kadife kutusuyla unutulmaz bir hediye alternatifi sunar.</p>",
    filter: (p) => p.category === "gumus"
  },
  "pembe-tasli-kugu-kolyeler": {
    slug: "pembe-tasli-kugu-kolyeler",
    name: "Pembe Taşlı Kuğu Kolyeler",
    h1: "Pembe Taşlı Kuğu Kolye Modelleri",
    seoTitle: "Pembe Taşlı Kuğulu Kolye Modelleri | Kuğulu Takı",
    seoDescription:
      "Pembe markiz ve pembe damla taşlı kuğulu kolye modelleri. Gümüş renk ve gold kaplama seçenekleri, LED ışıklı siyah kadife kutu ve not kartı dahil 499 TL.",
    lead: "Romantik pembe ve lila-pembe taşların kuğu zarafetiyle buluştuğu pembe taşlı kuğulu kolye tasarımları.",
    ogImage: "/public/images/silver-pink-studio.jpg",
    introHeading: "Pembe Kuğulu Kolye Neden En Çok Tercih Ediliyor?",
    introHtml:
      "<p><strong>Kuğulu kolye pembe</strong> taşlı modeller, sıcak ve romantik tonlarıyla sevgiliye, eşe veya yakın arkadaşa hediye seçiminde ilk sıralarda yer alır. Markiz kesim pembe taşlı kanat detayı veya damla kesim pembe kristal odak noktasıyla ışığı farklı açılardan yansıtır.</p><p>Hem gümüş renk hem de gold kaplama alternatifleriyle sunulan pembe taşlı kuğu kolyeler, açıldığı an yanan LED ışıklı kutuda hediyeye hazır olarak ulaşır.</p>",
    filter: (p) => p.stoneFilter === "pembe"
  },
  "markiz-tasli-kugu-kolyeler": {
    slug: "markiz-tasli-kugu-kolyeler",
    name: "Markiz Taşlı Kuğu Kolyeler",
    h1: "Markiz Taşlı Kuğu Kolye Modelleri",
    seoTitle: "Markiz Taşlı Kuğulu Kolye Modelleri | Kuğulu Takı",
    seoDescription:
      "Yüksek ışıltılı markiz kesim taşlı kuğulu kolye modelleri. Pembe, kristal beyaz ve gold lila seçenekleri LED ışıklı kutu ve not kartıyla 499 TL.",
    lead: "İnce uçlu markiz kesim taşların kuğu kanat formunu oluşturduğu yüksek ışıltılı taşlı kuğulu kolye modelleri.",
    ogImage: "/public/images/kugulu-kolye-koleksiyon-vitrin.jpg",
    introHeading: "Taşlı Kuğulu Kolyede Markiz Kesim Farkı",
    introHtml:
      "<p><strong>Taşlı kuğulu kolye</strong> tasarımlarında markiz kesim, ince ve uzun yapısıyla kuğu tüyü silüetini en doğal biçimde yansıtır. Her bir ışıltılı taş, hareket ettikçe ışığı kırarak zarif ama dikkat çekici bir parıltı üretir.</p><p>Pembe, saf kristal beyaz ve gold lila markiz seçeneklerini inceleyebilir; bakım ve seçim detayları için <a href=\"/kugulu-kolye-secim-rehberi\">kuğulu kolye seçim rehberimize</a> göz atabilirsiniz.</p>",
    filter: (p) =>
      (p.name || "").toLowerCase().includes("markiz") ||
      (p.subtitle || "").toLowerCase().includes("markiz") ||
      (p.stoneColor || "").toLowerCase().includes("markiz")
  }
};

function esc(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default async function handler(req, res) {
  const slug = String(req.query.slug || "").replace(/\.html$/, "").trim();
  const cat = SEO_CATEGORIES[slug];

  if (!cat) {
    res.status(404).setHeader("Content-Type", "text/html; charset=utf-8");
    return res.send(
      `<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8"><meta name="robots" content="noindex, nofollow"><title>Kategori Bulunamadı | Kuğulu Takı</title><link rel="stylesheet" href="/css/styles.css?v=6"></head><body style="background:#0b0b0e;color:#f5efe6;display:grid;place-items:center;min-height:100vh;text-align:center;padding:24px"><div><h1 style="font-family:Georgia,serif;margin-bottom:12px">Kategori Bulunamadı</h1><p style="margin-bottom:20px;color:#b8b3ab">Aradığınız kategori mevcut değil.</p><a href="/kugulu-kolye" class="btn btn-gold">Tüm Kuğu Kolyeleri Gör</a></div></body></html>`
    );
  }

  const state = await loadCmsState();
  const published = publicProducts(state);
  const items = published.filter(cat.filter);
  const canonical = `${SITE}/kategori/${cat.slug}`;
  const ogImage = `${SITE}${cat.ogImage}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE}/#organization`,
        name: "Kuğulu Takı",
        url: `${SITE}/`,
        logo: { "@type": "ImageObject", url: `${SITE}/public/images/logo.png?v=10` },
        sameAs: ["https://www.instagram.com/kugulutaki/", "https://www.shopier.com/kugulutaki"]
      },
      {
        "@type": "CollectionPage",
        name: cat.h1,
        url: canonical,
        description: cat.seoDescription,
        inLanguage: "tr-TR"
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Kuğulu Kolye", item: `${SITE}/kugulu-kolye` },
          { "@type": "ListItem", position: 3, name: cat.name, item: canonical }
        ]
      },
      {
        "@type": "ItemList",
        name: cat.name,
        numberOfItems: items.length,
        itemListElement: items.map((p, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "Product",
            name: p.name,
            url: `${SITE}/urun/${p.slug}`,
            image: (p.images?.[0] || cat.ogImage).startsWith("http")
              ? p.images[0]
              : `${SITE}${p.images?.[0] || cat.ogImage}`,
            sku: p.sku || p.id,
            brand: { "@type": "Brand", name: "Kuğulu Takı" },
            offers: {
              "@type": "Offer",
              priceCurrency: "TRY",
              price: Number(p.price || 499).toFixed(2),
              priceValidUntil: "2027-12-31",
              availability:
                p.inStock !== false && (p.stock ?? 1) > 0
                  ? "https://schema.org/InStock"
                  : "https://schema.org/OutOfStock",
              url: `${SITE}/urun/${p.slug}`
            }
          }
        }))
      }
    ]
  };

  const cardsHtml = items
    .map((p) => {
      const img1 = p.images?.[0] || cat.ogImage;
      const img2 = p.images?.[1] || img1;
      const alt1 = (p.imageAlts && p.imageAlts[0]) || p.name;
      const alt2 = (p.imageAlts && p.imageAlts[1]) || `${p.name} LED ışıklı kutu`;
      const disc = p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;
      const outOfStock = p.inStock === false || (typeof p.stock === "number" && p.stock <= 0);
      return `
        <article class="product-card ${outOfStock ? "is-out-of-stock" : ""}" data-id="${esc(p.id)}">
          <div class="product-media">
            <a href="/urun/${esc(p.slug)}" aria-label="${esc(p.name)} ürün sayfasına git" style="display:block;width:100%;height:100%;">
              <img src="${esc(img1)}" alt="${esc(alt1)}" class="img-primary" width="600" height="600" loading="eager" decoding="async" />
              <img src="${esc(img2)}" alt="${esc(alt2)}" class="img-secondary" width="600" height="600" loading="lazy" decoding="async" />
            </a>
            ${outOfStock ? `<div class="out-of-stock-ribbon">STOKTA YOK</div>` : ""}
            <div class="card-badges">
              ${disc > 0 ? `<span class="badge-discount">%${disc} İndirim</span>` : ""}
              <span class="badge-box">LED Kutu Dahil</span>
            </div>
          </div>
          <div class="product-body">
            <div class="product-meta">
              <span class="swatch-pill">
                <span class="swatch-dot" style="background:${esc(p.swatchHex || "#C9A45C")}"></span>
                <span>${esc(p.metal || "Kuğulu Takı")}</span>
              </span>
              <span class="product-stock-pill ${outOfStock ? "out-of-stock" : ""}">${outOfStock ? "Stokta Yok" : "Stokta"}</span>
            </div>
            <h2 class="product-title"><a href="/urun/${esc(p.slug)}">${esc(p.name)}</a></h2>
            <p class="product-subtitle">${esc(p.subtitle || "")}</p>
            <div class="product-pricing">
              <span class="price-current">${Number(p.price || 499).toLocaleString("tr-TR")} TL</span>
              ${p.oldPrice > p.price ? `<span class="price-old">${Number(p.oldPrice).toLocaleString("tr-TR")} TL</span>` : ""}
            </div>
            <div class="product-actions">
              <a href="/urun/${esc(p.slug)}" class="btn-card-buy">Ürünü İncele</a>
              <a href="${esc(p.shopierUrl || "https://www.shopier.com/kugulutaki")}" target="_blank" rel="noopener noreferrer" class="btn-card-cart" aria-label="${esc(p.name)} Shopier ile satın al" title="Shopier ile Satın Al">→</a>
            </div>
          </div>
        </article>`;
    })
    .join("");

  const otherCatsHtml = Object.values(SEO_CATEGORIES)
    .map(
      (c) =>
        `<a href="/kategori/${esc(c.slug)}" class="filter-btn ${c.slug === cat.slug ? "active" : ""}" style="text-decoration:none;">${esc(c.name)}</a>`
    )
    .join("");

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  res.setHeader("CDN-Cache-Control", "no-store");
  res.setHeader("Vercel-CDN-Cache-Control", "no-store");
  return res.status(200).send(`<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(cat.seoTitle)}</title>
  <meta name="description" content="${esc(cat.seoDescription)}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <link rel="canonical" href="${esc(canonical)}" />
  <meta property="og:locale" content="tr_TR" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Kuğulu Takı" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:title" content="${esc(cat.seoTitle)}" />
  <meta property="og:description" content="${esc(cat.seoDescription)}" />
  <meta property="og:image" content="${esc(ogImage)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(cat.seoTitle)}" />
  <meta name="twitter:description" content="${esc(cat.seoDescription)}" />
  <meta name="twitter:image" content="${esc(ogImage)}" />
  <meta name="theme-color" content="#0b0b0e" />
  <link rel="icon" href="/favicon.ico?v=10" sizes="any" />
  <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png?v=10" />
  <link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png?v=10" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=10" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" media="print" onload="this.media='all'" />
  <noscript><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" /></noscript>
  <link rel="stylesheet" href="/css/styles.css?v=6" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <link rel="stylesheet" href="/css/theme.css?v=37" />
  <script src="/js/theme.js?v=4"></script>
</head>
<body>
  <header class="site-header overlay-header solid-dark" id="site-header">
    <div class="container overlay-header-inner">
      <button class="overlay-menu-btn" id="mobile-menu-btn" aria-label="Menüyü Aç" aria-expanded="false">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="3" y1="6.5" x2="21" y2="6.5"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="17.5" x2="21" y2="17.5"></line></svg>
      </button>
      <a href="/" class="overlay-brand" aria-label="Kuğulu Takı Ana Sayfa">
        <img src="/public/images/logo.png?v=10" alt="Kuğulu Takı Logo" class="overlay-brand-logo" width="58" height="58" />
      </a>
      <button class="overlay-cart-btn" id="cart-open-btn" aria-label="Alışveriş Sepetini Aç">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l-1 13H7L6 7z"></path><path d="M9 7V5a3 3 0 0 1 6 0v2"></path></svg>
        <span class="overlay-cart-badge" id="cart-badge">0</span>
      </button>
    </div>
  </header>

  <div class="mobile-nav-overlay" id="mobile-nav-overlay"></div>
  <aside class="mobile-nav-drawer dark-drawer" id="mobile-nav-drawer" aria-hidden="true">
    <div class="mobile-nav-header">
      <div class="brand-logo"><img src="/public/images/logo.png?v=10" alt="Kuğulu Takı" class="brand-avatar-sm" width="38" height="38" /><span class="brand-name light">Kuğulu Takı</span></div>
      <button class="icon-close-btn dark-close" id="mobile-nav-close" aria-label="Kapat">✕</button>
    </div>
    <nav class="mobile-nav-links"><a class="mobile-link subtle-link" href="/kargo-ve-iade">Kargo Bilgileri</a>
      <a href="/" class="mobile-link">Ana Sayfa</a>
      <a href="/kugulu-kolye" class="mobile-link">Tüm Kuğulu Kolyeler</a>
      <a href="/kategori/gumus-kugu-kolyeler" class="mobile-link">Gümüş Renk Kuğu Kolyeler</a>
      <a href="/kategori/gold-kugu-kolyeler" class="mobile-link">Gold Kuğu Kolyeler</a>
      <a href="/kategori/pembe-tasli-kugu-kolyeler" class="mobile-link">Pembe Taşlı Kuğu Kolyeler</a>
      <a href="/kategori/markiz-tasli-kugu-kolyeler" class="mobile-link">Markiz Taşlı Kuğu Kolyeler</a>
      <div class="drawer-divider"></div>
      <a href="/kugu-kolyesinin-anlami" class="mobile-link subtle-link">Kuğu Kolyesinin Anlamı</a>
      <a href="/kugulu-kolye-hediye-rehberi" class="mobile-link subtle-link">Hediye Rehberi</a>
      <a href="/kugulu-kolye-secim-rehberi" class="mobile-link subtle-link">Seçim &amp; Bakım Rehberi</a>
    </nav>
    <div class="mobile-nav-footer"><a href="https://www.shopier.com/kugulutaki" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-full">Shopier Mağazasına Git</a></div>
  </aside>

  <main>
    <section class="subpage-hero">
      <div class="container">
        <nav class="breadcrumb-nav" aria-label="Sayfa Yolu">
          <a href="/">Ana Sayfa</a><span>/</span><a href="/kugulu-kolye">Kuğulu Kolye</a><span>/</span><span aria-current="page">${esc(cat.name)}</span>
        </nav>
        <h1 class="subpage-title">${esc(cat.h1)}</h1>
        <p class="subpage-lead">${esc(cat.lead)}</p>
      </div>
    </section>

    <section class="section compact-section">
      <div class="container">
        <div class="filter-bar compact-filter-bar" aria-label="Kuğu Kolye Kategorileri">
          <a href="/kugulu-kolye" class="filter-btn" style="text-decoration:none;">Tüm Modeller</a>
          ${otherCatsHtml}
        </div>
        <div class="product-grid">${cardsHtml}</div>
      </div>
    </section>

    <section class="prose-section">
      <div class="container">
        <article class="prose-card">
          <h2>${esc(cat.introHeading)}</h2>
          ${cat.introHtml}
          <h2>İlgili Rehberler</h2>
          <ul>
            <li><a href="/kugu-kolyesinin-anlami">Kuğu Kolyesinin Anlamı Nedir?</a></li>
            <li><a href="/kugulu-kolye-hediye-rehberi">Kuğulu Kolye Hediye Olarak Ne İfade Eder?</a></li>
            <li><a href="/kugulu-kolye-secim-rehberi">Kuğulu Kolye Seçerken Nelere Dikkat Edilmeli?</a></li>
            <li><a href="/kugulu-kolye">Tüm Kuğulu Kolye Modelleri ve Fiyatları</a></li>
          </ul>
        </article>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-bottom-inner" style="padding:24px 0"><a href="/kargo-ve-iade">Kargo Bilgileri</a>
      <p>© 2026 Kuğulu Takı. Tüm hakları saklıdır.</p>
      <p><a href="/">Ana Sayfa</a> • <a href="/kugulu-kolye">Kuğulu Kolye</a> • <a href="/kugu-kolyesinin-anlami">Kuğu Kolyesinin Anlamı</a></p>
    </div>
  </footer>

  <div class="drawer-overlay" id="cart-overlay"></div>
  <aside class="cart-drawer" id="cart-drawer" aria-hidden="true">
    <div class="cart-header"><div><h3>Sepetiniz</h3><span class="cart-header-sub">LED Işıklı Kutu &amp; Not Kartı Ücretsiz Dahil</span></div><button class="icon-close-btn" id="cart-close-btn">✕</button></div>
    <div class="cart-body" id="cart-items-container"></div>
    <div class="cart-footer" id="cart-footer"><div class="cart-savings-bar" id="cart-savings-bar"></div><div class="cart-total-row"><span>Toplam Tutar</span><strong id="cart-total-price">0 TL</strong></div><a href="https://www.shopier.com/kugulutaki" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-lg btn-full" id="cart-checkout-btn">Shopier ile Güvenli Ödemeye Geç</a></div>
  </aside>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <script src="/js/config.js?v=12" defer></script>
  <script src="/js/products.js?v=30" defer></script>
  <script src="/js/app.js?v=38" defer></script>
  <script src="/js/analytics.js?v=36" defer></script>
</body>
</html>`);
}
