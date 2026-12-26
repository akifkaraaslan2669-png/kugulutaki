import { loadCmsState } from "./_lib/cms-defaults.js";
import { publicProducts } from "./_lib/public-text.js";
import { loadReviews } from "./reviews.js";

const SITE = "https://www.kugulutaki.com";

function esc(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default async function handler(req, res) {
  const slug = String(req.query.slug || "").replace(/\.html$/, "").trim();
  const state = await loadCmsState();
  const published = publicProducts(state);
  const product = published.find((p) => p.slug === slug || p.id === slug);

  if (!product) {
    res.status(404).setHeader("Content-Type", "text/html; charset=utf-8");
    return res.send(
      `<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8"><meta name="robots" content="noindex, nofollow"><title>Ürün Bulunamadı | Kuğulu Takı</title><link rel="stylesheet" href="/css/styles.css?v=6"></head><body style="background:#0b0b0e;color:#f5efe6;display:grid;place-items:center;min-height:100vh;text-align:center;padding:24px"><div><h1 style="font-family:Georgia,serif;margin-bottom:12px">Ürün Bulunamadı</h1><p style="margin-bottom:20px;color:#b8b3ab">Aradığınız ürün yayından kaldırılmış veya taşınmış olabilir.</p><a href="/" class="btn btn-gold">Ana Sayfaya Dön</a></div></body></html>`
    );
  }

  const canonical = `${SITE}/urun/${product.slug}`;
  const mainImg = product.images?.[0] || "/public/images/silver-pink-studio.jpg";
  const ogImage = mainImg.startsWith("http") ? mainImg : `${SITE}${mainImg}`;
  const seoTitle = product.seoTitle || `${product.name} | Kuğulu Takı`;
  const seoDesc = product.seoDescription || product.description || `${product.name} — Kuğulu Takı.`;
  const inStock = product.inStock !== false && (product.stock ?? 1) > 0;
  const discount = product.oldPrice > product.price ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;

  const productCategories = [];
  if (product.category === "gold") {
    productCategories.push({ name: "Gold Kuğu Kolyeler", href: "/kategori/gold-kugu-kolyeler" });
  } else {
    productCategories.push({ name: "Gümüş Renk Kuğu Kolyeler", href: "/kategori/gumus-kugu-kolyeler" });
  }
  if (product.stoneFilter === "pembe") {
    productCategories.push({ name: "Pembe Taşlı Kuğu Kolyeler", href: "/kategori/pembe-tasli-kugu-kolyeler" });
  }
  if ((product.name || "").toLowerCase().includes("markiz") || (product.subtitle || "").toLowerCase().includes("markiz")) {
    productCategories.push({ name: "Markiz Taşlı Kuğu Kolyeler", href: "/kategori/markiz-tasli-kugu-kolyeler" });
  }
  const primaryCat = productCategories[0] || { name: "Kuğulu Kolye", href: "/kugulu-kolye" };

  const allReviews = await loadReviews();
  const approvedReviews = allReviews.filter(
    (r) => r.approved === true && (!r.productSlug || r.productSlug === product.slug || r.productSlug === product.id)
  );
  const productSchema = {
    "@type": "Product",
    name: product.name,
    sku: product.sku || product.id,
    description: product.description || seoDesc,
    image: (product.images || [mainImg]).map((img) => (img.startsWith("http") ? img : `${SITE}${img}`)),
    brand: { "@type": "Brand", name: "Kuğulu Takı" },
    category: primaryCat.name,
    material: product.metal || "Kaplama & ışıltılı Taş",
    offers: {
      "@type": "Offer",
      url: canonical,
      priceCurrency: "TRY",
      price: Number(product.price || 499).toFixed(2),
      priceValidUntil: "2027-12-31",
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "Kuğulu Takı" },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "TR" },
        shippingRate: { "@type": "MonetaryAmount", value: 50, currency: "TRY" }
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "TR",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 14,
        returnMethod: "https://schema.org/ReturnByMail"
      }
    }
  };
  if (approvedReviews.length > 0) {
    const avg =
      approvedReviews.reduce((s, r) => s + (Number(r.rating) || 5), 0) / approvedReviews.length;
    productSchema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: avg.toFixed(1),
      reviewCount: approvedReviews.length
    };
    productSchema.review = approvedReviews.slice(0, 10).map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.name },
      datePublished: r.date || "2026-12-06",
      reviewBody: r.comment,
      reviewRating: { "@type": "Rating", ratingValue: Number(r.rating) || 5, bestRating: 5 }
    }));
  }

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
      productSchema,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Kuğulu Kolye", item: `${SITE}/kugulu-kolye` },
          { "@type": "ListItem", position: 3, name: primaryCat.name, item: `${SITE}${primaryCat.href}` },
          { "@type": "ListItem", position: 4, name: product.name, item: canonical }
        ]
      }
    ]
  };

  const highlightsHtml = (Array.isArray(product.highlights) ? product.highlights : [])
    .map((h) => `<li>${esc(h)}</li>`)
    .join("");
  const catLinksHtml = productCategories
    .map((c) => `<a href="${esc(c.href)}">${esc(c.name)}</a>`)
    .join(" · ");

  const productVideos = Array.isArray(product.videos) ? product.videos.filter(Boolean) : [];
  const hasVideo = productVideos.length > 0;
  const videoPoster = (vid) => (/\.mp4$/i.test(vid) ? vid.replace(/\.mp4$/i, "-poster.jpg") : mainImg);

  const videoThumbsHtml = productVideos
    .map(
      (vid, i) =>
        `<button type="button" class="pdp-thumb ${i === 0 ? "active" : ""}" data-pdp-video="${esc(vid)}" aria-label="Ürün Videosu ${i + 1}"><img src="${esc(videoPoster(vid))}" alt="${esc(product.name)} video ${i + 1}" width="96" height="96" loading="eager" decoding="async" /><span class="thumb-video-badge">▶ VİDEO</span></button>`
    )
    .join("");

  const photoThumbsHtml = (product.images || [mainImg])
    .map((img, i) => {
      const alt = (product.imageAlts && product.imageAlts[i]) || `${product.name} görsel ${i + 1}`;
      return `<button type="button" class="pdp-thumb ${!hasVideo && i === 0 ? "active" : ""}" data-pdp-thumb="${esc(img)}" data-pdp-alt="${esc(alt)}" aria-label="Görsel ${i + 1}"><img src="${esc(img)}" alt="${esc(alt)}" width="96" height="96" loading="lazy" decoding="async" /></button>`;
    })
    .join("");

  const thumbsHtml = videoThumbsHtml + photoThumbsHtml;

  const relatedHtml = published
    .filter((r) => r.id !== product.id)
    .slice(0, 3)
    .map(
      (r) => `<article class="product-card">
        <a href="/urun/${esc(r.slug)}" class="product-media">
          <img src="${esc(r.images?.[0] || mainImg)}" alt="${esc(r.name)}" class="img-primary" width="600" height="600" loading="lazy" decoding="async" />
        </a>
        <div class="product-body">
          <h3 class="product-title"><a href="/urun/${esc(r.slug)}">${esc(r.name)}</a></h3>
          <div class="product-pricing">
            <span class="price-current">${Number(r.price).toLocaleString("tr-TR")} TL</span>
            ${r.oldPrice > r.price ? `<span class="price-old">${Number(r.oldPrice).toLocaleString("tr-TR")} TL</span>` : ""}
          </div>
          <a href="/urun/${esc(r.slug)}" class="btn-card-buy">Ürünü İncele</a>
        </div>
      </article>`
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
  <title>${esc(seoTitle)}</title>
  <meta name="description" content="${esc(seoDesc)}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <link rel="canonical" href="${esc(canonical)}" />
  <meta property="og:locale" content="tr_TR" />
  <meta property="og:type" content="product" />
  <meta property="og:site_name" content="Kuğulu Takı" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:title" content="${esc(seoTitle)}" />
  <meta property="og:description" content="${esc(seoDesc)}" />
  <meta property="og:image" content="${esc(ogImage)}" />
  <meta property="og:image:alt" content="${esc(product.name)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(seoTitle)}" />
  <meta name="twitter:description" content="${esc(seoDesc)}" />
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
  <link rel="stylesheet" href="/css/styles.css?v=21" />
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
    <nav class="mobile-nav-links">
      <a href="/" class="mobile-link">Ana Sayfa</a>
      <a href="/kugulu-kolye" class="mobile-link">Kuğulu Kolye Koleksiyonu</a>
      <a href="/kugu-kolyesinin-anlami" class="mobile-link">Kuğu Kolyesinin Anlamı</a>
      <a href="/hakkimizda" class="mobile-link subtle-link">Hakkımızda</a>
      <a href="/kargo-ve-iade" class="mobile-link subtle-link">Kargo Bilgileri ve İade</a>
      <a href="/iletisim" class="mobile-link subtle-link">İletişim</a>
    </nav>
    <div class="mobile-nav-footer"><a href="https://www.shopier.com/kugulutaki" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-full">Shopier Mağazasına Git</a></div>
  </aside>

  <main>
    <section class="pdp-section">
      <div class="container">
        <nav class="breadcrumb-nav pdp-breadcrumb" aria-label="Sayfa Yolu">
          <a href="/">Ana Sayfa</a><span>/</span><a href="/kugulu-kolye">Kuğulu Kolye</a><span>/</span><a href="${esc(primaryCat.href)}">${esc(primaryCat.name)}</a><span>/</span><span aria-current="page">${esc(product.name)}</span>
        </nav>

        <div class="pdp-grid">
          <div>
            <div class="pdp-main-photo ${inStock ? "" : "is-out-of-stock"}">
              ${
                hasVideo
                  ? `<video id="pdp-main-video" controls aria-label="Kuğu kolye ürün videosu" src="${esc(productVideos[0])}" poster="${esc(videoPoster(productVideos[0]))}" autoplay loop muted playsinline preload="metadata"></video>`
                  : ""
              }
              <img id="pdp-main-img" src="${esc(mainImg)}" alt="${esc(product.name)}" width="800" height="800" fetchpriority="high" ${hasVideo ? "hidden" : ""} />
              ${inStock ? "" : `<div class="out-of-stock-ribbon">STOKTA YOK</div>`}
            </div>
            <div class="pdp-thumbs">${thumbsHtml}</div>
          </div>

          <div class="pdp-info-card">
            <span class="pdp-kicker">${esc((product.metal || "KUĞULU TAKI").toUpperCase())} • ${inStock ? "STOKTA" : "TÜKENDİ"}</span>
            <h1 class="pdp-title">${esc(product.name)}</h1>
            <p class="pdp-subtitle">${esc(product.subtitle || "")}</p>

            <div class="blok-price-row pdp-price-block">
              ${discount > 0 ? `<span class="blok-discount-box">%${discount}</span>` : ""}
              <div class="blok-price-stack">
                ${product.oldPrice > product.price ? `<span class="blok-price-old">${Number(product.oldPrice).toLocaleString("tr-TR")} TL</span>` : ""}
                <span class="blok-price-current pdp-price-lg">${Number(product.price).toLocaleString("tr-TR")} TL</span>
              </div>
            </div>
            <p class="kt-ship">${Number(product.price) >= 800 ? "Kargo ücretsiz" : "+ 50 TL kargo · 800 TL ve üzeri ücretsiz"}</p>

            <div class="atelier-models"><strong>Diğer renk ve modeller</strong>
            <div>${published.filter(p => p.id !== product.id && p.images?.[0]).sort((a,b)=> Number(b.inStock !== false)-Number(a.inStock !== false)).map(p => `<a href="/urun/${encodeURIComponent(p.slug)}" title="${esc(p.name)}${p.inStock===false?' · Tükendi':''}"><img width="54" height="54" src="${esc(p.images[0])}" alt="${esc(p.name)}${p.inStock===false?' · Tükendi':''}" /></a>`).join("")}</div></div>
            <div class="pdp-perks-clean">
              <p>✓ LED ışıklı siyah kadife kutu ve özel hediye not kartı <strong>ücretsiz dahil</strong>.</p>
              <p>✓ İsteğe bağlı <strong>+50 TL Kuğu Sadakat Sertifikası &amp; QR Şarkı Kartı</strong>.</p>
            </div>

            <details class="atelier-note"><summary>Hediye notu ekle <small>Ücretsiz</small></summary><div class="pdp-note-clean">
              <label for="pdp-gift-note">Hediye Notunuz <span>(Ücretsiz • Kutu kapağına eklenir)</span></label>
              <textarea id="pdp-gift-note" rows="2" maxlength="160" placeholder="Örn: Seninle her an daha güzel... Seni çok seviyorum."></textarea><p class="kt-guide">Notu Shopier’da sipariş notu alanına yapıştırın. Instagram için önce siparişi tamamlayın, ardından sipariş numaranızı ve notunuzu <a href="https://ig.me/m/kugulutaki" target="_blank" rel="noopener">@kugulutaki</a> hesabına gönderin.</p></div></details><div class="pdp-cta-clean">
              <button type="button" class="pdp-btn-primary" data-pdp-buy="${esc(product.id)}" ${inStock ? "" : "disabled"}>
                ${inStock ? `SHOPIER İLE HEMEN SATIN AL (${Number(product.price).toLocaleString("tr-TR")} TL)` : "STOKTA YOK"}
              </button>
              <button type="button" class="pdp-btn-secondary" data-pdp-add-cart="${esc(product.id)}" ${inStock ? "" : "disabled"}>
                SEPETE EKLE
              </button>
            </div>

            <div class="atelier-delivery"><p class="kt-guide">PTT Kargo · 800 TL altı 50 TL, 800 TL ve üzeri ücretsiz<br>Gün içinde alınan siparişleri aynı gün, akşam alınanları ertesi gün kargoya veriyoruz. <a href="/kargo-ve-iade">Kargo bilgileri</a> · <a href="/kargo-ve-iade#satis">Satış ve cayma koşulları</a></p>
            </div>

            <details class="atelier-more" open><summary>Modelin detayları</summary><p class="pdp-description">${esc(product.description || "")}</p>
            ${highlightsHtml ? `<ul class="pdp-highlights-clean">${highlightsHtml}</ul>` : ""}

            <div class="pdp-specs">
              <div><strong>Kaplama</strong>${esc(product.metal || "-")}</div>
              <div><strong>Taş Detayı</strong>${esc(product.stoneColor || "-")}</div>
              <div><strong>Stok Durumu</strong>${inStock ? `Stokta${product.stock == null ? "" : " (" + Number(product.stock) + " adet)"}` : "Tükendi"}</div>
              <div><strong>Stok Kodu</strong>${esc(product.sku || product.id)}</div>
            </div>

            </details><div class="pdp-clean-links">
              ${catLinksHtml ? `${catLinksHtml} · ` : ""}<a href="/kugu-kolyesinin-anlami">Kuğu Kolyesinin Anlamı</a> · <a href="/kugulu-kolye-secim-rehberi">Bakım &amp; Seçim Rehberi</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section compact-section">
      <div class="container">
        <div class="compact-collection-head">
          <h2 class="compact-title">Diğer Kuğulu Kolye Modelleri</h2>
          <a href="/kugulu-kolye" class="compact-all-link">Tüm Koleksiyon →</a>
        </div>
        <div class="product-grid">${relatedHtml}</div>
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
  ${inStock ? `<div class="kt-buybar" id="kt-buybar" role="region" aria-label="Hızlı satın alma">
    <div class="kt-buybar-price"><strong>${Number(product.price).toLocaleString("tr-TR")} TL</strong><small>${Number(product.price) >= 800 ? "Kargo ücretsiz" : "+ 50 TL kargo"}</small></div>
    <button type="button" data-pdp-buy="${esc(product.id)}">SATIN AL</button>
  </div>
  <script>
    (function () {
      var bar = document.getElementById("kt-buybar");
      var main = document.querySelector(".pdp-info-card [data-pdp-buy]");
      function show(on) {
        bar.classList.toggle("is-hidden", !on);
        document.body.classList.toggle("kt-bar-on", on);
      }
      show(true);
      // Sayfadaki asıl satın alma düğmesi görünürken çubuk gizlenir
      if (main && "IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) { show(!entries[entries.length - 1].isIntersecting); }, { threshold: 0.6 }).observe(main);
      }
    })();
  </script>` : ""}
  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <script src="/js/config.js?v=12" defer></script>
  <script src="/js/products.js?v=30" defer></script>
  <script src="/js/app.js?v=38" defer></script>
  <script src="/js/analytics.js?v=36" defer></script>
</body>
</html>`);
}
