(function () {
  "use strict";

  const config = window.SITE_CONFIG || {};
  const localCatalog = window.PRODUCTS || [];
  let products = Array.isArray(window.PRODUCTS) ? [...window.PRODUCTS] : [];
  const CART_KEY = "kugulu_taki_cart_v1";

  let cart = loadCart();
  let activeFilter = "all";
  let searchQuery = "";
  let activeSort = "featured";
  let currentModalProduct = null;

  // DOM Elements
  const headerEl = document.getElementById("site-header");
  const announcementTextEl = document.getElementById("announcement-text");
  const productGridEl = document.getElementById("product-grid");
  const filterButtons = document.querySelectorAll(".filter-btn");

  // Modal Elements
  const modalBackdrop = document.getElementById("product-modal-backdrop");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalMainImg = document.getElementById("modal-main-img");
  const modalMainVideo = document.getElementById("modal-main-video");
  const modalThumbsEl = document.getElementById("modal-thumbs");
  const modalDiscountBadge = document.getElementById("modal-discount-badge");
  const modalKicker = document.getElementById("modal-kicker");
  const modalTitle = document.getElementById("modal-product-title");
  const modalSubtitle = document.getElementById("modal-product-subtitle");
  const modalPriceNew = document.getElementById("modal-price-new");
  const modalPriceOld = document.getElementById("modal-price-old");
  const modalSavePill = document.getElementById("modal-save-pill");
  const modalDescription = document.getElementById("modal-description");
  const modalHighlights = document.getElementById("modal-highlights");
  const modalGiftNote = document.getElementById("modal-gift-note");
  const modalDefaultActions = document.getElementById("modal-default-actions");
  const modalStartCheckoutBtn = document.getElementById("modal-start-checkout-btn");
  const modalShopierBtn = document.getElementById("modal-shopier-btn");
  const modalAddCartBtn = document.getElementById("modal-add-cart-btn");
  const checkoutForm = document.getElementById("shopier-checkout-form");
  const checkoutBackBtn = document.getElementById("checkout-back-btn");
  const checkoutSubmitBtn = document.getElementById("checkout-submit-btn");
  const checkoutErrorEl = document.getElementById("checkout-error");

  // Cart Drawer Elements
  const cartOpenBtn = document.getElementById("cart-open-btn");
  const cartCloseBtn = document.getElementById("cart-close-btn");
  const cartOverlay = document.getElementById("cart-overlay");
  const cartDrawer = document.getElementById("cart-drawer");
  const cartBadge = document.getElementById("cart-badge");
  const cartItemsContainer = document.getElementById("cart-items-container");
  const cartFooter = document.getElementById("cart-footer");
  const cartSavingsBar = document.getElementById("cart-savings-bar");
  const cartTotalPrice = document.getElementById("cart-total-price");
  const cartCheckoutBtn = document.getElementById("cart-checkout-btn");

  // Gift Section Elements
  const giftShowcaseImg = document.getElementById("gift-showcase-img");
  const giftThumbs = document.querySelectorAll(".gift-thumb");
  const noteTemplatesEl = document.getElementById("note-templates");
  const noteInput = document.getElementById("note-input");
  const notePreviewText = document.getElementById("note-preview-text");
  const noteProductSelect = document.getElementById("note-product-select");
  const useNoteCheckoutBtn = document.getElementById("use-note-checkout-btn");

  // Mobile Menu Elements
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileNavClose = document.getElementById("mobile-nav-close");
  const mobileNavOverlay = document.getElementById("mobile-nav-overlay");
  const mobileNavDrawer = document.getElementById("mobile-nav-drawer");
  const mobileLinks = document.querySelectorAll(".mobile-link");

  // Toast
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  /* --------------------------------------------------------------------------
     Initialize
     -------------------------------------------------------------------------- */
  async function copyGift(text) {
    try {
      await navigator.clipboard.writeText(text);
      alert("Notunuz kopyalandı. Shopier’da sipariş notu alanına yapıştırın.");
    } catch {
      alert("Otomatik kopyalama yapılamadı. Notunuzu elle kopyalayıp Shopier’da sipariş notuna yapıştırın.");
    }
  }
  function available(p, qty = 1) {
    return p && p.inStock !== false && (p.stock == null || Number(p.stock) >= qty);
  }

  function init() {
    initAnnouncements();
    document.querySelectorAll("#pdp-main-video,#modal-main-video").forEach(video => {
      const label = document.createElement("span");
      label.className = "kt-video-label";
      label.textContent = "Ürün videosu · LED kutu ve not kartı ücretsiz";
      video.parentElement.after(label);
      const sync = () => { label.hidden = video.hidden; };
      new MutationObserver(sync).observe(video, { attributes:true, attributeFilter:["hidden"] });
      sync();
    });
    document.addEventListener("click", e => {
      const target = e.target.closest("#cart-checkout-btn,#sepet-single-pay,[data-step-shopier],#sepet-open-all-shopier,.cart-item-shopier,#sepet-wa-order");
      if (target && target.getAttribute("href") !== "/sepet" && cart.some(c => !available(products.find(p => p.id === c.id), c.qty))) {
        e.preventDefault();
        e.stopImmediatePropagation();
        alert("Sepette stok miktarını aşan ürün var. Lütfen miktarı azaltın veya tükenen ürünü kaldırın.");
      }
    }, true);
    const local = localCatalog.find(p => p.id === document.querySelector("[data-pdp-buy]")?.dataset.pdpBuy);
    const sample = document.querySelector("[data-pdp-thumb]");
    local?.images.forEach((src,i) => {
      if (!sample || Array.from(document.querySelectorAll("[data-pdp-thumb]")).some(el => el.dataset.pdpThumb === src)) return;
      const thumb = sample.cloneNode(true);
      thumb.classList.remove("active");
      thumb.setAttribute("aria-label", "Görsel " + (document.querySelectorAll("[data-pdp-thumb]").length+1));
        thumb.dataset.pdpThumb = src;
      thumb.dataset.pdpAlt = local.imageAlts?.[i] || local.name;
      thumb.querySelector("img").src = src;
      thumb.querySelector("img").alt = thumb.dataset.pdpAlt;
      sample.parentElement.append(thumb);
    });
    document.querySelectorAll("#pdp-main-img,#modal-main-img").forEach(img => {
      img.tabIndex = 0;
      img.title = "Büyüt";
      const zoom = () => {
        const dialog = document.createElement("dialog");
        dialog.className = "kt-zoom";
        const close = document.createElement("button");
        close.textContent = "Kapat ×";
        dialog.append(close, img.cloneNode(false));
        dialog.lastChild.removeAttribute("id");
        document.body.append(dialog);
        dialog.addEventListener("click", () => dialog.close());
        dialog.onclose = () => dialog.remove();
        dialog.showModal();
      };
      img.onclick = zoom;
      img.onkeydown = e => { if (e.key === "Enter") zoom(); };
    });

    initSocialOverrides();
    renderProducts(activeFilter);
    initFilters();
    initGiftSection();
    initFaq();
    initModalEvents();
    initCartEvents();
    initMobileNav();
    initScrollEffects();
    initStandalonePdp();
    initReviewsModal();
    initHeaderSearch();
    initPwaSupport();
    renderCart();
    checkPaymentReturnStatus();
    hydrateFromLiveCms();
  }

  async function hydrateFromLiveCms() {
    try {
      const res = await fetch(`/api/public-cms?_t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) return;
      const cms = await res.json();

      if (Array.isArray(cms.products) && cms.products.length > 0) {
        products = cms.products.map(p => {
          const originals = localCatalog.find(item => item.id === p.id);
          const images = [...new Set([...(p.images || []), ...(originals?.images || [])])];
          return {...p, images, imageAlts: images.map(src => p.imageAlts?.[p.images.indexOf(src)] || originals?.imageAlts?.[originals.images.indexOf(src)] || p.name)};
        });
        window.PRODUCTS = products;
        const schema = Array.from(document.querySelectorAll('script[type="application/ld+json"]')).find(el => el.textContent.includes("/#koleksiyon"));
        if (schema) {
          const data = JSON.parse(schema.textContent);
          const collection = data["@graph"]?.find(node => node["@id"]?.endsWith("/#koleksiyon"));
          collection?.itemListElement?.forEach(row => {
            const item = products.find(p => p.sku === row.item.sku);
            if (item && row.item.offers) row.item.offers.availability = "https://schema.org/" + (available(item) ? "InStock" : "OutOfStock");
          });
          schema.textContent = JSON.stringify(data);
        }
        renderProducts(activeFilter);
        renderCart();
        if (noteProductSelect) {
          noteProductSelect.innerHTML = products
            .map((p) => `<option value="${p.id}">${p.name} — ${formatPrice(p.price)}</option>`)
            .join("");
        }
        /* Eğer tüm ürünler aynı fiyattaysa üst kayan banttaki tek fiyat yazısını da canlı güncelle */
        const uniquePrices = Array.from(new Set(products.map((p) => Number(p.price)).filter((n) => n > 0)));
        if (uniquePrices.length === 1) {
          const formatted = uniquePrices[0].toLocaleString("tr-TR");
          document.querySelectorAll(".luxury-marquee-track span").forEach((sp) => {
            if (sp.textContent && sp.textContent.includes("TEK FİYAT")) {
              sp.textContent = `✦ TÜM MODELLER TEK FİYAT ${formatted} TL`;
            }
          });
        }
      }

      const heroItem = products.find((p) => p.id === "siyah-beyaz-cift-kugu");
      const heroCard = document.querySelector(".kt-hero-product");
      if (heroCard && heroItem) {
        heroCard.querySelector("small").textContent = formatPrice(heroItem.price) + (shipping(heroItem.price) ? " + 50 TL kargo" : " · Kargo ücretsiz");
        heroCard.hidden = !available(heroItem);
      }

      if (cms.homepage) {
        const hp = cms.homepage;
        const kickerSpan = document.querySelector(".hero-kicker-lined span:nth-child(2)");
        if (kickerSpan && hp.eyebrow) kickerSpan.textContent = hp.eyebrow;
        const titleWhite = document.querySelector(".title-line-white");
        if (titleWhite && hp.titleWhite) titleWhite.textContent = hp.titleWhite;
        const titleGold = document.querySelector(".title-line-gold");
        if (titleGold && hp.titleGold) titleGold.textContent = hp.titleGold;
        const heroDesc = document.querySelector(".hero-cinematic-desc");
        if (heroDesc && hp.description) heroDesc.textContent = hp.description;
        const ctaSpan = document.querySelector(".btn-hero-pill span:first-child");
        if (ctaSpan && hp.ctaText) ctaSpan.textContent = hp.ctaText;
        const colTitle = document.querySelector(".compact-collection-head .compact-title");
        if (colTitle && hp.collectionTitle) colTitle.textContent = hp.collectionTitle;
        const desktopHeroImg = document.querySelector(".hero-cinematic .hero-bg-media img");
        if (desktopHeroImg && hp.heroDesktopImage) {
          desktopHeroImg.src =
            hp.heroDesktopImage === "/public/images/hero-swan-editorial.jpg"
              ? "/public/images/hero-swan-editorial.jpg?v=5"
              : hp.heroDesktopImage;
        }
        const mobileHeroSource = document.querySelector(".hero-cinematic .hero-bg-media source");
        if (mobileHeroSource && hp.heroMobileImage) {
          mobileHeroSource.srcset =
            hp.heroMobileImage === "/public/images/hero-swan-mobile.jpg"
              ? "/public/images/hero-swan-mobile-hd.webp"
              : hp.heroMobileImage;
        }
      }

      if (cms.pages && window.location.pathname.includes("kugu-kolyesinin-anlami")) {
        const h1 = document.querySelector(".subpage-title");
        const lead = document.querySelector(".subpage-lead");
        if (h1 && cms.pages.meaningTitle) h1.textContent = cms.pages.meaningTitle;
        if (lead && cms.pages.meaningLead) lead.textContent = cms.pages.meaningLead;
      }

      if (cms.seo && window.location.pathname === "/") {
        if (cms.seo.homeTitle && !["Kuğulu Takı | Kuğu Kolye Modelleri ve Özel Tasarımlar", "Kuğulu Kolye | Kuğu Takı Modelleri ve Özel Tasarımlar"].includes(cms.seo.homeTitle)) document.title = cms.seo.homeTitle;
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc && cms.seo.homeDescription) metaDesc.setAttribute("content", cms.seo.homeDescription);
      }

      if (cms.settings) {
        Object.assign(config, cms.settings);
        renderDedicatedCartPage();
        initSocialOverrides();
      }
    } catch {
      // Yerel önizlemede statik dosyalarla sorunsuz devam eder
    }
  }

  function initHeaderSearch() {
    const openBtn = document.getElementById("header-search-btn");
    const overlay = document.getElementById("header-search-overlay");
    const closeBtn = document.getElementById("header-search-close");
    const input = document.getElementById("header-search-input");
    const resultsEl = document.getElementById("header-search-results");
    if (!openBtn || !overlay || !input || !resultsEl) return;

    function renderOverlayResults(q) {
      const term = (q || "").trim().toLocaleLowerCase("tr-TR");
      const matched = term
        ? products.filter((p) =>
            `${p.name || ""} ${p.subtitle || ""} ${p.metal || ""} ${p.stoneColor || ""}`
              .toLocaleLowerCase("tr-TR")
              .includes(term)
          )
        : products.slice(0, 4);

      if (matched.length === 0) {
        resultsEl.innerHTML = `<p class="header-search-empty">"${term}" için ürün bulunamadı.</p>`;
        return;
      }

      resultsEl.innerHTML = matched
        .slice(0, 4)
        .map((p) => {
          const href = p.slug ? `/urun/${p.slug}` : p.url || "/kugulu-kolye";
          return `
            <a href="${href}" class="header-search-card">
              <img src="${p.images?.[0] || ""}" alt="${p.name}" width="72" height="72" />
              <div>
                <strong>${p.name}</strong>
                <span>${formatPrice(p.price)}</span>
              </div>
            </a>`;
        })
        .join("");
    }

    function openSearch() {
      overlay.classList.add("active");
      overlay.setAttribute("aria-hidden", "false");
      renderOverlayResults(input.value);
      setTimeout(() => input.focus(), 80);
    }

    function closeSearch() {
      overlay.classList.remove("active");
      overlay.setAttribute("aria-hidden", "true");
    }

    openBtn.addEventListener("click", openSearch);
    if (closeBtn) closeBtn.addEventListener("click", closeSearch);
    input.addEventListener("input", () => renderOverlayResults(input.value));
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeSearch();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && overlay.classList.contains("active")) closeSearch();
    });
  }

  function initPwaSupport() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    // Uygulama (PWA standalone) modunda açıldığında özel lüks karşılama ekranı
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
    if (isStandalone && !sessionStorage.getItem("kugulu_pwa_welcomed")) {
      sessionStorage.setItem("kugulu_pwa_welcomed", "1");
      const splash = document.createElement("div");
      splash.className = "pwa-splash";
      splash.setAttribute("role", "dialog");
      splash.setAttribute("aria-label", "Kuğulu Takı'ya Hoş Geldiniz");
      splash.innerHTML = `
        <img src="/public/images/logo.png?v=10" alt="Kuğulu Takı" class="pwa-splash-logo" width="108" height="108" />
        <span class="pwa-splash-kicker">FINE SWAN JEWELRY</span>
        <h2 class="pwa-splash-title">Kuğulu Takı'ya<br />Hoş Geldiniz</h2>
        <p class="pwa-splash-sub">Zarafetin en ışıltılı hali — özel tasarım kuğulu kolyelerle tanışın.</p>
        <div class="pwa-splash-bar"><span></span></div>
      `;
      document.body.appendChild(splash);
      const dismiss = () => {
        if (splash.classList.contains("closing")) return;
        splash.classList.add("closing");
        setTimeout(() => splash.remove(), 560);
      };
      splash.addEventListener("click", dismiss);
      setTimeout(dismiss, 2200);
    }

    let deferredPrompt = null;
    const installBtn = document.getElementById("pwa-install-btn");
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (installBtn) installBtn.hidden = false;
    });
    if (installBtn) {
      installBtn.addEventListener("click", async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        deferredPrompt = null;
        installBtn.hidden = true;
      });
    }
  }

  function initReviewsModal() {
    const backdrop = document.getElementById("reviews-modal-backdrop");
    const closeBtn = document.getElementById("reviews-modal-close");
    const bodyEl = document.getElementById("reviews-modal-body");
    if (!backdrop || !bodyEl) return;

    // Onaylı yorum yokken "Müşteri Yorumları" boş bir vaat olmasın; menüden yorum bırakılabilsin
    const pill = document.querySelector(".btn-reviews-pill");
    const drawerBtn = document.querySelector(".mobile-link[data-open-reviews]");
    fetch("/api/reviews")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.reviews?.length) return;
        if (pill) pill.hidden = false;
        if (drawerBtn) drawerBtn.textContent = "Müşteri Yorumları";
      })
      .catch(() => {});

    function escHtml(s) {
      return String(s || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    async function renderReviews() {
      let list = Array.isArray(window.CUSTOMER_REVIEWS) ? [...window.CUSTOMER_REVIEWS] : [];
      try {
        const res = await fetch("/api/reviews");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.reviews)) list = data.reviews;
        }
      } catch {}

      function compressReviewPhoto(file) {
        return new Promise((resolve) => {
          if (!file || !file.type.startsWith("image/")) return resolve("");
          const reader = new FileReader();
          reader.onload = () => {
            const img = new Image();
            img.onload = () => {
              const maxSide = 640;
              const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
              const w = Math.round(img.width * scale);
              const h = Math.round(img.height * scale);
              const canvas = document.createElement("canvas");
              canvas.width = w;
              canvas.height = h;
              canvas.getContext("2d").drawImage(img, 0, 0, w, h);
              resolve(canvas.toDataURL("image/jpeg", 0.72));
            };
            img.onerror = () => resolve("");
            img.src = reader.result;
          };
          reader.onerror = () => resolve("");
          reader.readAsDataURL(file);
        });
      }

      const listHtml =
        list.length === 0
          ? `<div class="reviews-empty-state">
              <p>Henüz onaylı yorum bulunmuyor. İlk gerçek müşteri yorumunu aşağıdan paylaşabilirsiniz.</p>
            </div>`
          : list
              .map(
                (r) => `
                  <article class="real-review-item">
                    <div class="real-review-stars">${"★".repeat(Number(r.rating) || 5)}${"☆".repeat(5 - (Number(r.rating) || 5))}</div>
                    <p>"${escHtml(r.comment || r.text)}"</p>
                    ${
                      r.photo
                        ? `<div style="margin:8px 0 10px;"><a href="${escHtml(r.photo)}" target="_blank" rel="noopener noreferrer"><img src="${escHtml(r.photo)}" alt="${escHtml(r.name)} müşteri fotoğrafı" style="width:92px;height:92px;object-fit:cover;border-radius:10px;border:1px solid rgba(201,164,92,0.4);" loading="lazy" /></a></div>`
                        : ""
                    }
                    <div class="real-review-meta">
                      <strong>${escHtml(r.name)} • ${escHtml(r.productName || r.product || "Kuğulu Kolye")}</strong>
                      <span>${escHtml(r.date || "")}</span>
                    </div>
                  </article>
                `
              )
              .join("");

      const prodOptions = products
        .map((p) => `<option value="${escHtml(p.slug || p.id)}" data-name="${escHtml(p.name)}">${escHtml(p.name)}</option>`)
        .join("");

      bodyEl.innerHTML = `
        ${listHtml}
        <form id="customer-review-form" class="review-submit-form">
          <h3>Yorum Bırak</h3>
          <div class="review-submit-row">
            <input type="text" name="name" placeholder="Adınız Soyadınız *" minlength="2" maxlength="60" required />
            <select name="rating" aria-label="Puan">
              <option value="5">★★★★★ (5 Yıldız)</option>
              <option value="4">★★★★☆ (4 Yıldız)</option>
              <option value="3">★★★☆☆ (3 Yıldız)</option>
              <option value="2">★★☆☆☆ (2 Yıldız)</option>
              <option value="1">★☆☆☆☆ (1 Yıldız)</option>
            </select>
          </div>
          <select name="productSlug" aria-label="Ürün">${prodOptions}</select>
          <textarea name="comment" rows="3" placeholder="Kolye, kutu ve hediye deneyiminizi paylaşın... *" minlength="8" maxlength="400" required></textarea>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:2px 0 6px;">
            <label style="display:inline-flex;align-items:center;gap:8px;padding:9px 14px;border:1px dashed rgba(201,164,92,0.65);border-radius:10px;cursor:pointer;font-size:0.84rem;font-weight:600;color:#44403c;background:#faf7f0;">
              📷 Fotoğraf Ekle (İsteğe bağlı)
              <input type="file" id="review-photo-input" accept="image/*" hidden />
            </label>
            <img id="review-photo-preview" alt="Önizleme" hidden style="width:52px;height:52px;object-fit:cover;border-radius:8px;border:1px solid rgba(201,164,92,0.5);" />
            <button type="button" id="review-photo-clear" hidden style="border:none;background:none;color:#b91c1c;font-size:0.8rem;cursor:pointer;">Kaldır</button>
          </div>
          <button type="submit" class="btn btn-gold btn-full" id="review-submit-btn">Yorumu Gönder</button>
        </form>
      `;

      const form = document.getElementById("customer-review-form");
      let uploadedPhotoDataUrl = "";
      if (form) {
        const uParams = new URLSearchParams(window.location.search);
        const puanParam = uParams.get("puan");
        if (puanParam && ["1", "2", "3", "4", "5"].includes(puanParam)) {
          form.rating.value = puanParam;
        }
        const photoInput = document.getElementById("review-photo-input");
        const photoPreview = document.getElementById("review-photo-preview");
        const photoClear = document.getElementById("review-photo-clear");
        if (photoInput) {
          photoInput.addEventListener("change", async () => {
            const file = photoInput.files?.[0];
            if (!file) return;
            uploadedPhotoDataUrl = await compressReviewPhoto(file);
            if (uploadedPhotoDataUrl && photoPreview && photoClear) {
              photoPreview.src = uploadedPhotoDataUrl;
              photoPreview.hidden = false;
              photoClear.hidden = false;
            }
          });
        }
        if (photoClear) {
          photoClear.addEventListener("click", () => {
            uploadedPhotoDataUrl = "";
            if (photoInput) photoInput.value = "";
            if (photoPreview) photoPreview.hidden = true;
            photoClear.hidden = true;
          });
        }

        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          const btn = document.getElementById("review-submit-btn");
          const sel = form.productSlug;
          const productName = sel.options[sel.selectedIndex]?.getAttribute("data-name") || "Kuğulu Kolye";
          btn.disabled = true;
          btn.textContent = "Gönderiliyor...";
          try {
            const res = await fetch("/api/reviews", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                name: form.name.value.trim(),
                rating: Number(form.rating.value),
                productSlug: sel.value,
                productName,
                comment: form.comment.value.trim(),
                photo: uploadedPhotoDataUrl
              })
            });
            const data = await res.json();
            if (!res.ok || !data.ok) {
              showToast(data.error || "Yorum gönderilemedi.");
            } else {
              form.reset();
              uploadedPhotoDataUrl = "";
              if (photoPreview) photoPreview.hidden = true;
              if (photoClear) photoClear.hidden = true;
              showToast(data.message || "Yorumunuz alındı! Onay sonrası yayınlanacaktır.");
            }
          } catch {
            showToast("Bağlantı hatası, lütfen tekrar deneyin.");
          } finally {
            btn.disabled = false;
            btn.textContent = "Yorumu Gönder";
          }
        });
      }
    }

    function openReviews() {
      closeMobileNav();
      renderReviews();
      backdrop.classList.add("active");
      backdrop.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }

    function closeReviews() {
      backdrop.classList.remove("active");
      backdrop.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    document.querySelectorAll("[data-open-reviews]").forEach((btn) => {
      btn.addEventListener("click", openReviews);
    });
    if (closeBtn) closeBtn.addEventListener("click", closeReviews);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeReviews();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeReviews();
    });
  }

  function initStandalonePdp() {
    const pdpMainImg = document.getElementById("pdp-main-img");
    const pdpMainVideo = document.getElementById("pdp-main-video");
    const allThumbs = document.querySelectorAll("[data-pdp-thumb], [data-pdp-video]");

    function showPdpPhoto(src, alt) {
      if (pdpMainVideo) {
        pdpMainVideo.pause();
        pdpMainVideo.hidden = true;
      }
      if (pdpMainImg) {
        pdpMainImg.hidden = false;
        pdpMainImg.src = src;
        if (alt) pdpMainImg.alt = alt;
      }
    }

    function showPdpVideo(src) {
      if (!pdpMainVideo) return;
      if (pdpMainImg) pdpMainImg.hidden = true;
      pdpMainVideo.hidden = false;
      if (pdpMainVideo.getAttribute("src") !== src) {
        pdpMainVideo.src = src;
      }
      pdpMainVideo.currentTime = 0;
      pdpMainVideo.play().catch(() => {});
    }

    allThumbs.forEach((btn) => {
      btn.addEventListener("click", () => {
        allThumbs.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const videoSrc = btn.getAttribute("data-pdp-video");
        if (videoSrc) {
          showPdpVideo(videoSrc);
        } else {
          showPdpPhoto(btn.getAttribute("data-pdp-thumb"), btn.getAttribute("data-pdp-alt"));
        }
      });
    });

    if (pdpMainVideo && !pdpMainVideo.hidden) {
      pdpMainVideo.play().catch(() => {});
    }

    document.querySelectorAll("[data-pdp-add-cart]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-pdp-add-cart");
        if (id) {
          addToCart(id);
          openCart();
        }
      });
    });

    document.querySelectorAll("[data-pdp-buy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-pdp-buy");
        const product = products.find((p) => p.id === id);
        if (!product) return;
        const noteEl = document.getElementById("pdp-gift-note");
        const giftNote = noteEl ? noteEl.value.trim() : "";
        if (giftNote) {
          await copyGift(giftNote);
        }
        window.open(product.shopierUrl, "_blank", "noopener,noreferrer");
      });
    });
  }

  function checkPaymentReturnStatus() {
    const params = new URLSearchParams(window.location.search);
    const status = params.get("odeme");
    const orderId = params.get("siparis");
    if (status === "basarili") {
      showToast(`Siparişiniz alındı! Sipariş No: ${orderId || "Onaylandı"} — Teşekkürler 🦢`);
      window.history.replaceState({}, "", window.location.pathname);
    } else if (status === "hata") {
      showToast("Ödeme tamamlanamadı. Lütfen tekrar deneyin.");
      window.history.replaceState({}, "", window.location.pathname);
    }
  }

  /* --------------------------------------------------------------------------
     Announcement Rotation
     -------------------------------------------------------------------------- */
  function initAnnouncements() {
    const list = config.announcements || [];
    if (!announcementTextEl || list.length <= 1) return;
    let idx = 0;
    setInterval(() => {
      idx = (idx + 1) % list.length;
      announcementTextEl.style.opacity = "0";
      setTimeout(() => {
        announcementTextEl.textContent = list[idx];
        announcementTextEl.style.opacity = "1";
      }, 260);
    }, 4500);
  }

  /* --------------------------------------------------------------------------
     Optional TikTok & WhatsApp Overrides from config.js
     -------------------------------------------------------------------------- */
  function normalizeWhatsappNumber(raw) {
    let digits = String(raw || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.startsWith("0") && digits.length === 11) digits = "90" + digits.slice(1);
    else if (digits.startsWith("5") && digits.length === 10) digits = "90" + digits;
    return digits;
  }

  function formatPhoneTR(digits) {
    if (digits.length === 12 && digits.startsWith("90")) {
      return `+90 ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 10)} ${digits.slice(10, 12)}`;
    }
    return `+${digits}`;
  }

  function initSocialOverrides() {
    const tiktokPill = document.getElementById("tiktok-status-pill");
    if (tiktokPill && config.tiktokUrl) {
      const a = document.createElement("a");
      a.href = config.tiktokUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.className = "btn btn-outline-dark";
      a.textContent = "TikTok'ta Takip Et";
      tiktokPill.replaceWith(a);
    }

    const waDigits = normalizeWhatsappNumber(config.whatsappNumber);
    const waHref = waDigits
      ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
          "Merhaba Kuğulu Takı, kuğu kolyeler hakkında bilgi almak istiyorum."
        )}`
      : "";

    let supportBtn = document.getElementById("floating-support-btn");
    if (waHref) {
      if (!supportBtn) {
        supportBtn = document.createElement("a");
        supportBtn.id = "floating-support-btn";
        supportBtn.target = "_blank";
        supportBtn.rel = "noopener noreferrer";
        document.body.append(supportBtn);
      }
      supportBtn.className = "kt-wa";
      supportBtn.textContent = "WhatsApp";
    }
    if (supportBtn && waHref) {
      supportBtn.href = waHref;
      supportBtn.setAttribute("aria-label", "WhatsApp Destek");
      const span = supportBtn.querySelector("span");
      if (span) span.textContent = "WhatsApp Destek";
    }

    // İletişim sayfasındaki WhatsApp, Instagram ve Shopier bilgilerini canlı CMS ayarlarından doldur
    const contactWaRow = document.getElementById("contact-whatsapp-row");
    const contactWaLink = document.getElementById("contact-whatsapp-link");
    const contactWaCta = document.getElementById("contact-whatsapp-cta");
    const contactWaBtn = document.getElementById("contact-whatsapp-btn");
    if (waDigits && contactWaRow && contactWaLink) {
      contactWaRow.hidden = false;
      contactWaLink.href = waHref;
      contactWaLink.textContent = formatPhoneTR(waDigits);
      let call = document.getElementById("kt-call") || document.createElement("a");
      call.id = "kt-call";
      call.href = "tel:+" + waDigits;
      call.textContent = "Telefonla ara";
      call.style.marginLeft = "12px";
      contactWaRow.append(call);
      if (contactWaCta && contactWaBtn) {
        contactWaCta.hidden = false;
        contactWaBtn.href = waHref;
      }
    }

    const contactIg = document.getElementById("contact-instagram-link");
    if (contactIg && config.instagramUrl) {
      contactIg.href = config.instagramUrl;
      if (config.instagramHandle) contactIg.textContent = config.instagramHandle;
    }

    const contactShopier = document.getElementById("contact-shopier-link");
    if (contactShopier && config.shopierStoreUrl) {
      contactShopier.href = config.shopierStoreUrl;
    }

    if (config.shopierStoreUrl) {
      document.querySelectorAll('a[href="https://www.shopier.com/kugulutaki"]').forEach((a) => {
        a.href = config.shopierStoreUrl;
      });
    }
    if (config.instagramUrl) {
      document.querySelectorAll('a[href*="instagram.com/kugulutaki"]').forEach((a) => {
        if (a.id !== "floating-support-btn" || !waHref) a.href = config.instagramUrl;
      });
    }
    if (config.brandName) {
      document.querySelectorAll(".brand-name").forEach((el) => {
        el.textContent = config.brandName;
      });
    }
  }

  /* --------------------------------------------------------------------------
     Products Rendering & Filtering
     -------------------------------------------------------------------------- */
  function getFilteredProducts(filter) {
    let list =
      filter === "all"
        ? products
        : products.filter((p) => p.category === filter || p.stoneFilter === filter);
    if (searchQuery) {
      const q = searchQuery.toLocaleLowerCase("tr-TR");
      list = list.filter((p) =>
        `${p.name || ""} ${p.subtitle || ""} ${p.metal || ""} ${p.stoneColor || ""} ${p.description || ""}`
          .toLocaleLowerCase("tr-TR")
          .includes(q)
      );
    }
    if (activeSort === "price-asc") {
      list = [...list].sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (activeSort === "price-desc") {
      list = [...list].sort((a, b) => (b.price || 0) - (a.price || 0));
    } else if (activeSort === "discount") {
      list = [...list].sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
    }
    return list;
  }

  function renderProducts(filter) {
    if (!productGridEl) return;
    // Stokta olmayanlar her sıralamada sona
    const list = [...getFilteredProducts(filter)].sort((a, b) => Number(available(b)) - Number(available(a)));

    productGridEl.innerHTML = list
      .map((product) => {
        const primaryImg = product.images[0];
        const secondaryImg = product.images[1] || product.images[0];
        const primaryAlt = (product.imageAlts && product.imageAlts[0]) || product.name;
        const secondaryAlt = (product.imageAlts && product.imageAlts[1]) || `${product.name} LED ışıklı kutu`;
        const productUrl = product.slug ? `/urun/${product.slug}` : (product.url || "/kugulu-kolye");
        const outOfStock = product.inStock === false || (typeof product.stock === "number" && product.stock <= 0);
        const discPct =
          product.oldPrice > product.price
            ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
            : Number(product.discountPercent) || 0;
        return `
          <article class="product-card blok-card ${outOfStock ? "is-out-of-stock" : ""}" data-id="${product.id}">
            <div class="product-media blok-media">
              <a href="${productUrl}" aria-label="${product.name} ürün sayfasına git" style="display:block;width:100%;height:100%;">
                <img src="${primaryImg}" alt="${primaryAlt}" class="img-primary" width="600" height="600" loading="lazy" decoding="async" />
                <img src="${secondaryImg}" alt="${secondaryAlt}" class="img-secondary" width="600" height="600" loading="lazy" decoding="async" />
              </a>
              ${outOfStock ? `<div class="out-of-stock-ribbon">STOKTA YOK</div>` : ""}
              <button type="button" class="quick-view-btn" data-open-modal="${product.id}">
                Hızlı İncele
              </button>
            </div>

            <div class="blok-cart-bar">
              ${
                outOfStock
                  ? `<button type="button" class="blok-add-cart-btn is-disabled" disabled>STOKTA YOK</button>`
                  : `<button type="button" class="blok-add-cart-btn" data-add-cart="${product.id}">SEPETE EKLE</button>`
              }
            </div>

            <div class="product-body blok-body">
              <h3 class="product-title blok-title">
                <a href="${productUrl}">${product.name}</a>
              </h3>

              <div class="blok-price-row">
                ${discPct > 0 ? `<span class="blok-discount-box">%${discPct}</span>` : ""}
                <div class="blok-price-stack">
                  ${product.oldPrice > product.price ? `<span class="blok-price-old">${formatPrice(product.oldPrice)}</span>` : ""}
                  <span class="blok-price-current">${formatPrice(product.price)}</span>
                </div>
              </div>

              <p class="blok-hint">${outOfStock ? "Stokta Yok" : `${shippingLabel(product.price) === "Ücretsiz" ? "Kargo ücretsiz" : "+ 50 TL kargo"} · LED Işıklı Kutu & Not Kartı Dahil`}</p>
            </div>
          </article>
        `;
      })
      .join("");

    if (!modalMainImg) productGridEl.querySelectorAll("[data-open-modal]").forEach(b => { b.textContent = "Ürünü incele"; });
    // Bind card events
    productGridEl.querySelectorAll("[data-open-modal]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = el.getAttribute("data-open-modal");
        openProductModal(id);
      });
    });

    productGridEl.querySelectorAll("[data-add-cart]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.getAttribute("data-add-cart");
        addToCart(id);
      });
    });
  }

  function initFilters() {
    const searchInput = document.getElementById("product-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        searchQuery = searchInput.value.trim();
        renderProducts(activeFilter);
      });
    }
    const sortSelect = document.getElementById("product-sort-select");
    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        activeSort = sortSelect.value || "featured";
        renderProducts(activeFilter);
      });
    }
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterButtons.forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        activeFilter = btn.getAttribute("data-filter") || "all";
        renderProducts(activeFilter);
      });
    });
  }

  /* --------------------------------------------------------------------------
     Product Detail Modal
     -------------------------------------------------------------------------- */
  function openProductModal(productId, options = {}) {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    if (!modalMainImg) { window.location.assign("/urun/" + encodeURIComponent(product.slug)); return; }
    currentModalProduct = product;
    if (typeof window.KuguluTrack === "function") {
      window.KuguluTrack("product_view", { productId: product.id, productName: product.name, price: product.price });
    }

    const prodVideos = Array.isArray(product.videos) ? product.videos.filter(Boolean) : [];
    const hasVideo = prodVideos.length > 0 && Boolean(modalMainVideo);
    const videoPosterUrl = (vidSrc) =>
      /\.mp4$/i.test(vidSrc) ? vidSrc.replace(/\.mp4$/i, "-poster.jpg") : product.images[0];

    modalMainImg.src = product.images[0];
    modalMainImg.alt = product.name;
    if (hasVideo) {
      modalMainImg.hidden = true;
      modalMainVideo.hidden = false;
      modalMainVideo.poster = videoPosterUrl(prodVideos[0]);
      modalMainVideo.src = prodVideos[0];
      modalMainVideo.play().catch(() => {});
    } else {
      if (modalMainVideo) {
        modalMainVideo.pause();
        modalMainVideo.hidden = true;
      }
      modalMainImg.hidden = false;
    }
    modalDiscountBadge.textContent = `%${product.discountPercent} İndirim`;
    modalKicker.textContent = `${product.metal.toUpperCase()} • ${product.badge.toUpperCase()}`;
    modalTitle.textContent = product.name;
    modalSubtitle.textContent = product.subtitle;
    modalPriceNew.textContent = formatPrice(product.price);
    modalPriceOld.textContent = formatPrice(product.oldPrice);
    modalSavePill.textContent = `${product.oldPrice - product.price} TL Kazanç`;
    modalDescription.textContent = product.description;
    modalShopierBtn.href = product.shopierUrl;
    modalShopierBtn.hidden = !available(product);
    if (modalAddCartBtn) modalAddCartBtn.disabled = !available(product);
    if (modalStartCheckoutBtn) modalStartCheckoutBtn.disabled = !available(product);
    if (!available(product)) modalKicker.textContent = "STOKTA YOK";

    if (modalStartCheckoutBtn) {
      const span = modalStartCheckoutBtn.querySelector("span");
      if (span) span.textContent = `Notumla Shopier'da Öde (${formatPrice(product.price)})`;
    }

    if (modalGiftNote) {
      if (typeof options.giftNote === "string") {
        modalGiftNote.value = options.giftNote;
      } else if (!modalGiftNote.value.trim() && noteInput) {
        modalGiftNote.value = noteInput.value.trim();
      }
    }

    // Reset checkout form view
    if (checkoutForm && modalDefaultActions) {
      const openCheckout = Boolean(options.openCheckout);
      checkoutForm.hidden = !openCheckout;
      modalDefaultActions.style.display = openCheckout ? "none" : "flex";
    }
    if (checkoutErrorEl) checkoutErrorEl.hidden = true;

    modalHighlights.innerHTML = product.highlights
      .map((item) => `<li>${item}</li>`)
      .join("");

    const videoThumbHtml = prodVideos
      .map(
        (vidSrc, index) => `
          <button type="button" class="modal-thumb ${index === 0 ? "active" : ""}" data-video="${vidSrc}" aria-label="Video ${index + 1}">
            <img src="${videoPosterUrl(vidSrc)}" alt="${product.name} video ${index + 1}" />
            <span class="thumb-video-badge">▶ VİDEO</span>
          </button>
        `
      )
      .join("");

    const imgThumbHtml = product.images
      .map(
        (imgSrc, index) => `
          <button type="button" class="modal-thumb ${!hasVideo && index === 0 ? "active" : ""}" data-img="${imgSrc}" aria-label="Görsel ${index + 1}">
            <img src="${imgSrc}" alt="${product.name} görsel ${index + 1}" />
          </button>
        `
      )
      .join("");

    modalThumbsEl.innerHTML = videoThumbHtml + imgThumbHtml;

    modalThumbsEl.querySelectorAll(".modal-thumb").forEach((thumb) => {
      thumb.addEventListener("click", () => {
        modalThumbsEl.querySelectorAll(".modal-thumb").forEach((t) => t.classList.remove("active"));
        thumb.classList.add("active");
        const videoSrc = thumb.getAttribute("data-video");
        if (videoSrc && modalMainVideo) {
          modalMainImg.hidden = true;
          modalMainVideo.hidden = false;
          if (modalMainVideo.getAttribute("src") !== videoSrc) {
            modalMainVideo.src = videoSrc;
          }
          modalMainVideo.currentTime = 0;
          modalMainVideo.play().catch(() => {});
        } else {
          if (modalMainVideo) {
            modalMainVideo.pause();
            modalMainVideo.hidden = true;
          }
          modalMainImg.hidden = false;
          modalMainImg.src = thumb.getAttribute("data-img");
        }
      });
    });

    modalBackdrop.classList.add("active");
    modalBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeProductModal() {
    if (modalMainVideo) {
      modalMainVideo.pause();
    }
    modalBackdrop.classList.remove("active");
    modalBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function initModalEvents() {
    if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeProductModal);
    if (modalBackdrop) {
      modalBackdrop.addEventListener("click", (e) => {
        if (e.target === modalBackdrop) closeProductModal();
      });
    }
    if (modalAddCartBtn) {
      modalAddCartBtn.addEventListener("click", () => {
        if (!currentModalProduct) return;
        addToCart(currentModalProduct.id);
        closeProductModal();
        openCart();
      });
    }
    if (modalStartCheckoutBtn && checkoutForm && modalDefaultActions) {
      modalStartCheckoutBtn.addEventListener("click", async () => {
        if (!currentModalProduct) return;
        const giftNote = modalGiftNote ? modalGiftNote.value.trim() : "";

        // Shopier API henüz aktif değilse adresi iki kez sorma — notu otomatik kopyalayıp direkt Shopier'a yönlendir
        if (!config.shopierApiEnabled) {
          if (giftNote) {
            await copyGift(giftNote);
          }
          window.open(currentModalProduct.shopierUrl, "_blank", "noopener,noreferrer");
          return;
        }

        modalDefaultActions.style.display = "none";
        checkoutForm.hidden = false;
        const firstInput = checkoutForm.querySelector("input");
        if (firstInput) firstInput.focus();
      });
    }
    if (checkoutBackBtn && checkoutForm && modalDefaultActions) {
      checkoutBackBtn.addEventListener("click", () => {
        checkoutForm.hidden = true;
        modalDefaultActions.style.display = "flex";
      });
    }
    if (checkoutForm) {
      checkoutForm.addEventListener("submit", handleShopierCheckoutSubmit);
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (document.querySelector("dialog[open]")) return;
        if (modalBackdrop?.classList.contains("active")) closeProductModal();
        if (cartDrawer?.classList.contains("active")) closeCart();
        if (mobileNavDrawer?.classList.contains("active")) closeMobileNav();
      }
    });
  }

  /* --------------------------------------------------------------------------
     Gift Box & Live Note Card Customizer
     -------------------------------------------------------------------------- */
  function initGiftSection() {
    giftThumbs.forEach((btn) => {
      btn.addEventListener("click", () => {
        giftThumbs.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const src = btn.getAttribute("data-src");
        if (giftShowcaseImg && src) giftShowcaseImg.src = src;
      });
    });

    const templates = config.giftNoteTemplates || [];
    if (noteTemplatesEl && templates.length) {
      noteTemplatesEl.innerHTML = templates
        .map(
          (tpl, i) => `
            <button type="button" class="note-template-btn ${i === 0 ? "active" : ""}" data-tpl-index="${i}">
              ${tpl.label}
            </button>
          `
        )
        .join("");

      noteTemplatesEl.querySelectorAll(".note-template-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          noteTemplatesEl.querySelectorAll(".note-template-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          const idx = Number(btn.getAttribute("data-tpl-index"));
          const selected = templates[idx];
          if (selected && noteInput && notePreviewText) {
            noteInput.value = selected.text;
            notePreviewText.textContent = selected.text;
          }
        });
      });
    }

    if (noteInput && notePreviewText) {
      noteInput.addEventListener("input", () => {
        const val = noteInput.value.trim();
        notePreviewText.textContent = val || "Sevgi dolu notunuz burada görünecek...";
      });
    }

    if (noteProductSelect && products.length) {
      noteProductSelect.innerHTML = products
        .map((p) => `<option value="${p.id}">${p.name} — ${formatPrice(p.price)}</option>`)
        .join("");
    }

    if (useNoteCheckoutBtn && noteProductSelect) {
      useNoteCheckoutBtn.addEventListener("click", async () => {
        const selectedId = noteProductSelect.value || products[0]?.id;
        const product = products.find((p) => p.id === selectedId) || products[0];
        const text = noteInput ? noteInput.value.trim() : "";

        if (!available(product)) return showToast("Bu ürün stokta yok.");
        if (!config.shopierApiEnabled && product) {
          if (text) {
            await copyGift(text);
          }
          window.open(product.shopierUrl, "_blank", "noopener,noreferrer");
          return;
        }

        openProductModal(selectedId, { giftNote: text, openCheckout: true });
      });
    }
  }

  async function handleShopierCheckoutSubmit(e) {
    e.preventDefault();
    if (!currentModalProduct || !checkoutForm) return;

    const formData = new FormData(checkoutForm);
    const buyer = {
      name: String(formData.get("name") || "").trim(),
      surname: String(formData.get("surname") || "").trim(),
      phone: String(formData.get("phone") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      city: String(formData.get("city") || "").trim(),
      postcode: String(formData.get("postcode") || "34000").trim(),
      address: String(formData.get("address") || "").trim()
    };
    const giftNote = modalGiftNote ? modalGiftNote.value.trim() : "";

    if (checkoutErrorEl) checkoutErrorEl.hidden = true;
    if (checkoutSubmitBtn) {
      checkoutSubmitBtn.disabled = true;
      checkoutSubmitBtn.textContent = "Shopier Güvenli Ödeme Hazırlanıyor...";
    }

    try {
      const res = await fetch("/api/shopier-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: currentModalProduct.id,
          qty: 1,
          giftNote,
          buyer
        })
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.action || !data.fields) {
        // API henüz aktif değilse kullanıcıyı mağdur etmeden Shopier ürün sayfasına yönlendir
        if (res.status === 404 || res.status === 503 || data.code === "SHOPIER_NOT_CONFIGURED") {
          if (giftNote) {
            try {
              await navigator.clipboard.writeText(giftNote);
            } catch {
              // ignore clipboard error
            }
          }
          showToast("Shopier ürün sayfası açılıyor (notunuz hazırlandı)...");
          window.open(currentModalProduct.shopierUrl, "_blank", "noopener,noreferrer");
          return;
        }
        throw new Error(data.error || "Ödeme başlatılamadı.");
      }

      // İmzalı Shopier POST formunu oluştur ve doğrudan 3D Secure kart ekranına yönlendir
      const postForm = document.createElement("form");
      postForm.method = "POST";
      postForm.action = data.action;
      postForm.style.display = "none";

      Object.entries(data.fields).forEach(([key, value]) => {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = String(value);
        postForm.appendChild(input);
      });

      document.body.appendChild(postForm);
      postForm.submit();
    } catch (err) {
      if (checkoutErrorEl) {
        checkoutErrorEl.textContent = err.message || "Bir hata oluştu, lütfen tekrar deneyin.";
        checkoutErrorEl.hidden = false;
      }
    } finally {
      if (checkoutSubmitBtn) {
        checkoutSubmitBtn.disabled = false;
        checkoutSubmitBtn.textContent = "Shopier 3D Secure Kart Ekranına Geç";
      }
    }
  }

  /* --------------------------------------------------------------------------
     Cart State & Drawer
     -------------------------------------------------------------------------- */
  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }

  function addToCart(productId) {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const existing = cart.find((item) => item.id === productId);
    if (!available(product, (existing?.qty || 0) + 1)) return showToast("Bu adet için yeterli stok yok.");
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: productId, qty: 1 });
    }
    saveCart();
    renderCart();
    if (typeof window.KuguluTrack === "function") {
      window.KuguluTrack("add_to_cart", { productId: product.id, productName: product.name, price: product.price });
    }
    showToast(`${product.shortName} sepete eklendi.`);
  }

  function updateQty(productId, delta) {
    const idx = cart.findIndex((item) => item.id === productId);
    if (idx === -1) return;
    if (delta > 0 && !available(products.find(p => p.id === productId), cart[idx].qty + delta)) return showToast("Bu adet için yeterli stok yok.");
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) {
      cart.splice(idx, 1);
    }
    saveCart();
    renderCart();
  }

  const shipping = amount => amount >= 800 || amount <= 0 ? 0 : 50;
  const shippingLabel = amount => shipping(amount) ? "50 TL" : "Ücretsiz";
  function renderCart() {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    if (cartBadge) cartBadge.textContent = String(totalCount);

    const promoBar = document.getElementById("cart-promo-bar");
    if (promoBar) promoBar.hidden = true;
    const totalRow = document.querySelector("#cart-drawer .cart-total-row");
    if (totalRow && !document.getElementById("kt-rate")) {
      totalRow.insertAdjacentHTML("beforebegin", '<a id="kt-rate" href="/kargo-ve-iade">PTT Kargo · 800 TL altı 50 TL, 800 TL ve üzeri ücretsiz</a>');
    }
    const upsellWrap = document.getElementById("cart-upsell-wrap");
    if (upsellWrap) {
      const inCartIds = new Set(cart.map((c) => c.id));
      const suggestions = products.filter((p) => available(p) && !inCartIds.has(p.id)).slice(0, 2);
      if (cart.length > 0 && suggestions.length > 0) {
        upsellWrap.hidden = false;
        upsellWrap.innerHTML = `
          <div class="cart-upsell-title">Bunları da Beğenebilirsiniz</div>
          <div class="cart-upsell-grid">
            ${suggestions
              .map(
                (p) => `
                <div class="cart-upsell-card">
                  <img src="${p.images?.[0] || ""}" alt="${p.name}" width="48" height="48" />
                  <div class="cart-upsell-info">
                    <strong>${p.shortName || p.name}</strong>
                    <span>${formatPrice(p.price)}</span>
                  </div>
                  <button type="button" class="cart-upsell-add" data-upsell-add="${p.id}">+ Ekle</button>
                </div>`
              )
              .join("")}
          </div>
        `;
        upsellWrap.querySelectorAll("[data-upsell-add]").forEach((btn) =>
          btn.addEventListener("click", () => addToCart(btn.getAttribute("data-upsell-add")))
        );
      } else {
        upsellWrap.hidden = true;
      }
    }

    renderDedicatedCartPage();
    if (!cartItemsContainer || !cartFooter) return;

    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="cart-empty">
          <p>Sepetiniz henüz boş.</p>
          <button type="button" class="btn btn-dark" id="cart-browse-btn">Koleksiyonu Keşfet</button>
        </div>
      `;
      cartFooter.style.display = "none";
      const browseBtn = document.getElementById("cart-browse-btn");
      if (browseBtn) {
        browseBtn.addEventListener("click", () => {
          closeCart();
          document.getElementById("koleksiyon")?.scrollIntoView({ behavior: "smooth" });
        });
      }
      return;
    }

    cartFooter.style.display = "block";

    let totalPrice = 0;
    let totalOldPrice = 0;

    cartItemsContainer.innerHTML = cart
      .map((entry) => {
        const p = products.find((item) => item.id === entry.id);
        if (!p) return "";
        totalPrice += p.price * entry.qty;
        totalOldPrice += p.oldPrice * entry.qty;

        return `
          <div class="cart-item">
            <img src="${p.images[0]}" alt="${p.name}" />
            <div>
              <div class="cart-item-title">${p.name}</div>
              <div class="cart-item-meta">Birim fiyat: ${formatPrice(p.price)} • ${p.metal} • LED Kutu Ücretsiz • Not Kartı Ücretsiz</div>
              <div class="cart-item-controls">
                <div class="qty-control">
                  <button type="button" data-qty-minus="${p.id}" aria-label="Azalt">−</button>
                  <span>${entry.qty}</span>
                  <button type="button" data-qty-plus="${p.id}" aria-label="Artır">+</button>
                </div>
                <span class="cart-item-price">${formatPrice(p.price * entry.qty)}</span>
              </div>
              <a href="${p.shopierUrl}" target="_blank" rel="noopener noreferrer" class="cart-item-shopier">
                Bu ürünü doğrudan Shopier'da öde →
              </a>
            </div>
          </div>
        `;
      })
      .join("");

    const savings = totalOldPrice - totalPrice;
    if (cartSavingsBar) {
      cartSavingsBar.textContent = `Lansman indirimiyle ${formatPrice(savings)} tasarruf ediyorsunuz • LED Kutu Ücretsiz`;
    }
    if (cartTotalPrice) {
      const rate = document.getElementById("kt-rate");
      if (rate) rate.textContent = "PTT Kargo · " + shippingLabel(totalPrice) + " (800 TL ve üzeri ücretsiz)";
      cartTotalPrice.textContent = formatPrice(totalPrice + shipping(totalPrice));
    }

    // Smart Shopier checkout routing
    if (cartCheckoutBtn) {
      if (cart.length === 1) {
        const onlyProduct = products.find((p) => p.id === cart[0].id);
        cartCheckoutBtn.href = onlyProduct ? onlyProduct.shopierUrl : config.shopierStoreUrl;
        cartCheckoutBtn.target = "_blank";
        cartCheckoutBtn.textContent = "Shopier ile Güvenli Ödemeye Geç";
      } else {
        // 2+ üründe özel /sepet sayfasına yönlendir (her ürünün Shopier sepet adımı + WhatsApp toplu sipariş)
        cartCheckoutBtn.href = "/sepet";
        cartCheckoutBtn.removeAttribute("target");
        cartCheckoutBtn.textContent = `Sepete Git & ${totalCount} Ürünü Öde →`;
      }
    }

    cartItemsContainer.querySelectorAll("[data-qty-minus]").forEach((btn) => {
      btn.addEventListener("click", () => updateQty(btn.getAttribute("data-qty-minus"), -1));
    });
    cartItemsContainer.querySelectorAll("[data-qty-plus]").forEach((btn) => {
      btn.addEventListener("click", () => updateQty(btn.getAttribute("data-qty-plus"), 1));
    });
  }

  function renderDedicatedCartPage() {
    const root = document.getElementById("sepet-page-root");
    if (!root) return;

    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    if (cart.length === 0) {
      root.innerHTML = `
        <div class="cart-page-card" style="max-width:560px;margin:0 auto;text-align:center;padding:42px 24px;">
          <h2 style="font-family:var(--font-serif);font-size:2rem;margin:0 0 10px;">Sepetiniz Şu An Boş</h2>
          <p style="color:#57534e;margin:0 0 22px;">LED ışıklı siyah kadife kutu ve özel not kartı (Ücretsiz) dahil kuğulu kolye koleksiyonumuzu inceleyin.</p>
          <a href="/kugulu-kolye" class="btn btn-gold btn-lg">Koleksiyonu Keşfet →</a>
        </div>
      `;
      return;
    }

    let totalPrice = 0;
    let totalOldPrice = 0;
    const isMulti = cart.length > 1;

    const previousNote = document.getElementById("sepet-gift-note")?.value || "";
    const itemsHtml = cart
      .map((entry, idx) => {
        const p = products.find((item) => item.id === entry.id);
        if (!p) return "";
        totalPrice += p.price * entry.qty;
        totalOldPrice += (p.oldPrice || p.price) * entry.qty;
        const pUrl = p.slug ? `/urun/${p.slug}` : "/kugulu-kolye";
        return `
          <div class="cart-page-item">
            <a href="${pUrl}"><img src="${p.images?.[0] || ""}" alt="${p.name}" width="88" height="88" /></a>
            <div>
              <div class="cart-page-item-head">
                <a href="${pUrl}" class="cart-page-item-title">${p.name}</a>
                <button type="button" class="cart-page-remove" data-page-remove="${p.id}">Kaldır ✕</button>
              </div>
              <div class="cart-item-meta">Birim fiyat: ${formatPrice(p.price)} • ${p.metal || ""} • LED Kutu Ücretsiz • Not Kartı Ücretsiz</div>
              <div class="cart-item-controls" style="margin-top:8px;">
                <div class="qty-control">
                  <button type="button" data-page-minus="${p.id}" aria-label="Azalt">−</button>
                  <span>${entry.qty}</span>
                  <button type="button" data-page-plus="${p.id}" aria-label="Artır">+</button>
                </div>
                <span class="cart-item-price">${formatPrice(p.price * entry.qty)}</span>
              </div>
              ${
                isMulti
                  ? `<a href="${p.shopierUrl}" target="_blank" rel="noopener noreferrer" class="cart-page-step-btn" data-step-shopier="${idx + 1}">
                      ${idx + 1}. Ürünü Shopier Sepetine Ekle (${entry.qty} adet) →
                    </a>`
                  : ""
              }
            </div>
          </div>
        `;
      })
      .join("");

    const savings = Math.max(0, totalOldPrice - totalPrice);
    const onlyProduct = cart.length === 1 ? products.find((p) => p.id === cart[0].id) : null;
    const waDigits = normalizeWhatsappNumber(config.whatsappNumber);

    const buildOrderSummaryText = () => {
      const noteVal = (document.getElementById("sepet-gift-note")?.value || "").trim();
      const lines = cart
        .map((entry, i) => {
          const p = products.find((x) => x.id === entry.id);
          return p ? `${i + 1}) ${p.name} x${entry.qty} (${formatPrice(p.price * entry.qty)})` : "";
        })
        .filter(Boolean);
      return `Merhaba Kuğulu Takı, sepetimdeki ürünler için sipariş vermek istiyorum:\n${lines.join("\n")}\nPTT Kargo: ${shippingLabel(totalPrice)}\nToplam: ${formatPrice(totalPrice + shipping(totalPrice))}${noteVal ? `\nHediye Notum: ${noteVal}` : ""}`;
    };

    root.innerHTML = `
      <div class="cart-page-grid">
        <div class="cart-page-card">
          ${
            isMulti
              ? `<div class="cart-multi-notice">
                  <strong>Ürünlerinizi Shopier mağazasında seçip ödeyeceksiniz.</strong> Numaralı bağlantıları sırayla açın ve her ürünün adedini Shopier’da kontrol edin.
                </div>`
              : ""
          }
          ${itemsHtml}
        </div>

        <aside class="cart-page-card">
          <h2 style="font-family:var(--font-serif);font-size:1.75rem;margin:0 0 14px;">Sipariş Özeti</h2>
          <div class="cart-summary-row"><span>Ürün Adedi</span><strong>${totalCount} adet</strong></div>
          <div class="cart-summary-row"><span>LED Işıklı Kutu &amp; Not Kartı</span><strong style="color:#15803d;">Ücretsiz</strong></div>
          ${savings > 0 ? `<div class="cart-summary-row"><span>Lansman İndirimi (fiyata dahil)</span><strong style="color:#b45309;">-${formatPrice(savings)}</strong></div>` : ""}
          <div class="cart-summary-row"><span>Ara toplam</span><strong>${formatPrice(totalPrice)}</strong></div><div class="cart-summary-row"><a href="/kargo-ve-iade">PTT Kargo</a><strong>${shippingLabel(totalPrice)}</strong></div><div class="cart-summary-total"><span>Toplam</span><span>${formatPrice(totalPrice + shipping(totalPrice))}</span></div>

          <p class="kt-guide">800 TL ve üzeri siparişlerde kargo ücretsizdir. <a href="/kargo-ve-iade#satis">Sipariş öncesi bilgiler ve cayma hakkı</a></p><label for="sepet-gift-note" style="display:block;font-size:0.84rem;font-weight:600;color:#1c1917;">💌 Hediye Notunuz (Ücretsiz • Kutu kapağına eklenir)</label>
          <textarea id="sepet-gift-note" class="cart-page-note" rows="2" maxlength="160" placeholder="Kutu kapağına eklenecek notunuzu yazın..."></textarea><p class="kt-guide">Notu Shopier’da sipariş notu alanına yapıştırın. Instagram için önce siparişi tamamlayın, ardından sipariş numaranızı ve notunuzu <a href="https://ig.me/m/kugulutaki" target="_blank" rel="noopener">@kugulutaki</a> hesabına gönderin.</p>

          ${
            onlyProduct
              ? `<a href="${onlyProduct.shopierUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-lg btn-full" id="sepet-single-pay">Shopier ile Güvenli Ödemeye Geç →</a>`
              : `<button type="button" class="btn btn-gold btn-lg btn-full" id="sepet-open-all-shopier">Seçili Ürünleri Shopier'da Aç →</button>`
          }

          ${
            waDigits
              ? `<button type="button" class="btn btn-outline-dark btn-full" id="sepet-wa-order" style="margin-top:10px;">💬 WhatsApp ile Toplu Sipariş / Tek Link İste</button>`
              : `<a href="${config.instagramUrl || "https://www.instagram.com/kugulutaki/"}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-dark btn-full" style="margin-top:10px;">Instagram'dan Hızlı Destek Al</a>`
          }
        </aside>
      </div>
    `;

    const noteField = root.querySelector("#sepet-gift-note");
    noteField.value = previousNote;
    root.querySelectorAll("#sepet-single-pay,[data-step-shopier]").forEach(a => a.addEventListener("click", async e => {
      if (!noteField.value.trim()) return;
      e.preventDefault();
      await copyGift(noteField.value.trim());
      window.open(a.href, "_blank", "noopener,noreferrer");
    }));
    root.querySelectorAll("[data-page-minus]").forEach((b) =>
      b.addEventListener("click", () => updateQty(b.getAttribute("data-page-minus"), -1))
    );
    root.querySelectorAll("[data-page-plus]").forEach((b) =>
      b.addEventListener("click", () => updateQty(b.getAttribute("data-page-plus"), 1))
    );
    root.querySelectorAll("[data-page-remove]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = b.getAttribute("data-page-remove");
        cart = cart.filter((x) => x.id !== id);
        saveCart();
        renderCart();
      })
    );
    root.querySelectorAll("[data-step-shopier]").forEach((a) =>
      a.addEventListener("click", () => {
        a.classList.add("done");
        a.textContent = "✓ Shopier'da Açıldı — Sepete Ekleyin";
      })
    );

    const openAllBtn = document.getElementById("sepet-open-all-shopier");
    if (openAllBtn) {
      openAllBtn.addEventListener("click", () => {
        const firstLink = root.querySelector("[data-step-shopier]");
        if (firstLink) {
          firstLink.scrollIntoView({ behavior: "smooth", block: "center" });
          showToast("Ürünlerinizi Shopier mağazasında seçip ödeyeceksiniz. Numaralı bağlantıları sırayla açın.");
        }
      });
    }

    const waBtn = document.getElementById("sepet-wa-order");
    if (waBtn && waDigits) {
      waBtn.addEventListener("click", () => {
        const msg = buildOrderSummaryText();
        window.open(`https://wa.me/${waDigits}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
      });
    }
  }

  function openCart() {
    cartDrawer.classList.add("active");
    cartOverlay.classList.add("active");
    cartDrawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeCart() {
    cartDrawer.classList.remove("active");
    cartOverlay.classList.remove("active");
    cartDrawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function initCartEvents() {
    if (cartOpenBtn) {
      cartOpenBtn.addEventListener("click", (e) => {
        e.preventDefault();
        window.location.href = "/sepet";
      });
    }
    if (cartCloseBtn) cartCloseBtn.addEventListener("click", closeCart);
    if (cartOverlay) cartOverlay.addEventListener("click", closeCart);

  }

  /* --------------------------------------------------------------------------
     FAQ Accordion
     -------------------------------------------------------------------------- */
  function initFaq() {
    document.querySelectorAll(".faq-question").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        if (!item) return;
        const isOpen = item.classList.contains("open");
        document.querySelectorAll(".faq-item").forEach((i) => {
          i.classList.remove("open");
          const q = i.querySelector(".faq-question");
          if (q) q.setAttribute("aria-expanded", "false");
        });
        if (!isOpen) {
          item.classList.add("open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     Mobile Nav & Scroll Effects
     -------------------------------------------------------------------------- */
  function openMobileNav() {
    mobileNavDrawer.classList.add("active");
    mobileNavOverlay.classList.add("active");
    mobileNavDrawer.setAttribute("aria-hidden", "false");
    mobileMenuBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeMobileNav() {
    mobileNavDrawer.classList.remove("active");
    mobileNavOverlay.classList.remove("active");
    mobileNavDrawer.setAttribute("aria-hidden", "true");
    if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  function initMobileNav() {
    if (mobileMenuBtn) mobileMenuBtn.addEventListener("click", openMobileNav);
    if (mobileNavClose) mobileNavClose.addEventListener("click", closeMobileNav);
    if (mobileNavOverlay) mobileNavOverlay.addEventListener("click", closeMobileNav);
    mobileLinks.forEach((link) => link.addEventListener("click", closeMobileNav));
  }

  function initScrollEffects() {
    const heroEl = document.querySelector(".hero-cinematic");
    const collectionEl = document.getElementById("koleksiyon");

    window.addEventListener(
      "scroll",
      () => {
        if (headerEl) {
          headerEl.classList.toggle("scrolled", window.scrollY > 12);
        }
        if (heroEl && window.innerWidth <= 768) {
          heroEl.classList.toggle("cover-turned", window.scrollY > 36);
        }
      },
      { passive: true }
    );

    // Mobil dergi kapağı geçişi (0.65 sn akıcı animasyon — masaüstünü etkilemez)
    if (!heroEl || !collectionEl) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let isAnimating = false;
    let touchStartY = 0;

    function smoothPageTurn(targetY, duration = 650) {
      if (isAnimating) return;
      isAnimating = true;
      const startY = window.scrollY;
      const delta = targetY - startY;
      const startTime = performance.now();

      function easeOutQuart(t) {
        return 1 - Math.pow(1 - t, 4);
      }

      function step(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        window.scrollTo(0, startY + delta * easeOutQuart(progress));
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          isAnimating = false;
        }
      }
      requestAnimationFrame(step);
    }

    function getCollectionTop() {
      const headerHeight = headerEl ? headerEl.offsetHeight : 68;
      return Math.max(0, collectionEl.getBoundingClientRect().top + window.scrollY - headerHeight + 4);
    }

    const heroDiscoverBtn = heroEl.querySelector(".btn-hero-pill");
    if (heroDiscoverBtn) {
      heroDiscoverBtn.addEventListener("click", (e) => {
        if (window.innerWidth > 768) return;
        e.preventDefault();
        heroEl.classList.add("cover-turned");
        smoothPageTurn(getCollectionTop(), 650);
      });
    }

    window.addEventListener(
      "touchstart",
      (e) => {
        if (window.innerWidth > 768 || e.touches.length !== 1) return;
        touchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );

    window.addEventListener(
      "touchend",
      (e) => {
        if (window.innerWidth > 768 || isAnimating || !e.changedTouches.length) return;
        // Modal veya çekmece açıkken kaydırma geçişini tetikleme
        if (document.body.style.overflow === "hidden") return;

        const diffY = touchStartY - e.changedTouches[0].clientY;
        const colTop = getCollectionTop();

        // Kapaktayken aşağı kaydırma -> ürünlere dergi sayfası gibi akıcı geçiş
        if (window.scrollY < 45 && diffY > 36) {
          heroEl.classList.add("cover-turned");
          smoothPageTurn(colTop, 650);
          return;
        }

        // Ürünlerin başındayken yukarı kaydırma -> tekrar kapağa akıcı dönüş
        if (window.scrollY >= colTop - 40 && window.scrollY <= colTop + 70 && diffY < -36) {
          heroEl.classList.remove("cover-turned");
          smoothPageTurn(0, 650);
        }
      },
      { passive: true }
    );
  }

  /* --------------------------------------------------------------------------
     Helpers
     -------------------------------------------------------------------------- */
  function formatPrice(val) {
    return `${Number(val).toLocaleString("tr-TR")} ${config.currency || "TL"}`;
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 3000);
  }

  init();
  initAtelier();
  function initAtelier() {
    const home = productGridEl;
    const detail = document.querySelector(".pdp-grid");
    if (!home && !detail) return;
    const key = "kt-favorites-v1";
    let saved = new Set();
    try { saved = new Set(JSON.parse(localStorage.getItem(key) || "[]")); } catch {}
    const heart = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 21 3.6 12.8C-2.6 6.2 6.2-1 12 5.5 17.8-1 26.6 6.2 20.4 12.8Z"/></svg>';
    const nav = document.createElement("nav");
    nav.className = "atelier-nav";
    nav.setAttribute("aria-label","Koleksiyon bağlantıları");
    nav.innerHTML = '<a href="/#koleksiyon">Kolyeler</a><a href="/#hediye-konsepti">Hediye kutusu</a><a href="/sertifika">Sadakat sertifikası</a>';
    document.querySelector(".overlay-header-inner")?.append(nav);
    const open = document.createElement("button");
    open.className = "atelier-list";
    open.innerHTML = heart + "<span></span>";
    if (document.querySelector(".overlay-header-actions")) document.querySelector(".overlay-header-actions").prepend(open);
    else document.querySelector(".overlay-header-inner")?.append(open);
    const dialog = document.createElement("dialog");
    dialog.className = "atelier-dialog";
    dialog.setAttribute("aria-label","Favorilerim");
    dialog.innerHTML = '<form method="dialog"><button aria-label="Kapat">×</button></form><h2>Favorilerim</h2><div></div><a href="/#koleksiyon">Koleksiyona dön →</a>';
    document.body.append(dialog);
    dialog.querySelector("a").onclick = () => dialog.close();
    const body = dialog.querySelector("div");
    function refresh() {
      const items = products.filter(p => saved.has(p.id));
      open.setAttribute("aria-label","Favorilerim (" + items.length + ")");
      open.lastChild.textContent = items.length || "";
      document.querySelectorAll(".atelier-heart").forEach(btn => {
        const active = saved.has(btn.dataset.model);
        btn.setAttribute("aria-pressed",String(active));
        btn.setAttribute("aria-label",(active ? "Favorilerden çıkar — " : "Favorilere ekle — ") + btn.dataset.name);
      });
      if (!dialog.open) return;
      body.replaceChildren();
      if (!items.length) body.textContent = "Beğendiğiniz kolyelerin kalbine dokunun. Seçimleriniz bu tarayıcıda saklanır.";
      items.forEach(p => {
        const row = document.createElement("article");
        const link = document.createElement("a");
        link.href = "/urun/" + encodeURIComponent(p.slug);
        const pic = new Image();
        pic.src = p.images[0];
        pic.alt = "";
        link.append(pic,p.name + " · " + formatPrice(p.price) + (available(p) ? "" : " · Tükendi"));
        row.append(link,makeHeart(p));
        body.append(row);
      });
    }
    function makeHeart(p) {
      const b = document.createElement("button");
      b.className = "atelier-heart";
      b.type = "button";
      b.dataset.model = p.id;
      b.dataset.name = p.name;
      b.innerHTML = heart;
      b.onclick = () => {
        if (saved.has(p.id)) saved.delete(p.id); else saved.add(p.id);
        try { localStorage.setItem(key,JSON.stringify([...saved])); } catch {}
        refresh();
      };
      return b;
    }
    open.onclick = () => { dialog.showModal(); refresh(); };
    function decorate() {
      if (home) {
        const all = document.querySelector("body:not(.has-overlay-hero) [data-filter=all]");
        if (all) all.textContent = "Tümü (" + products.length + ")";
        const cards = productGridEl.querySelectorAll(".blok-card");
        cards.forEach(card => {
          const item = products.find(p => p.id === card.dataset.id);
          if (item && !card.querySelector(".atelier-heart")) card.querySelector(".blok-media").append(makeHeart(item));
        });
        const count = document.querySelector(".atelier-count");
        if (count) count.textContent = cards.length + " model";
      }
      refresh();
    }
    if (home) {
      const count = document.createElement("span");
      count.className = "atelier-count";
      count.setAttribute("aria-live","polite");
      document.querySelector("#koleksiyon .compact-filter-bar")?.append(count);
      new MutationObserver(decorate).observe(productGridEl,{childList:true});
    }
    if (detail) {
      const item = products.find(p => p.id === detail.querySelector("[data-pdp-buy]").dataset.pdpBuy);
      if (item) detail.querySelector(".pdp-main-photo").append(makeHeart(item));
      const note = detail.querySelector("#pdp-gift-note");
      const chars = document.createElement("small");
      chars.className = "atelier-chars";
      note.after(chars);
      note.oninput = () => { chars.textContent = note.value.length + " / " + note.maxLength; };
      note.oninput();
      const photo = detail.querySelector(".pdp-main-photo");
      const move = step => {
        const slides = Array.from(detail.querySelectorAll("[data-pdp-thumb],[data-pdp-video]"));
        const i = slides.findIndex(b => b.classList.contains("active"));
        slides[(i + step + slides.length) % slides.length]?.click();
      };
      let start;
      photo.addEventListener("touchstart",e => { start=e.touches.length===1 ? e.touches[0] : null; },{passive:true});
      photo.addEventListener("touchend",e => {
        if (!start || e.target.tagName==="VIDEO") return;
        const dx=e.changedTouches[0].clientX-start.clientX;
        if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY)*2) move(dx<0?1:-1);
      },{passive:true});
      for (const step of [-1,1]) {
        const button = document.createElement("button");
        button.className = "atelier-arrow";
        button.textContent = step<0 ? "‹" : "›";
        button.setAttribute("aria-label",step<0?"Önceki görsel":"Sonraki görsel");
        button.onclick = () => move(step);
        photo.append(button);
      }
    }
    decorate();
    document.querySelectorAll(".atelier-list").forEach(btn => btn.title = "Favorilerim");
  }



  /* E-posta anketinden ?yorum=1 ile gelen müşteriye yorum penceresini otomatik aç */
  try {
    const uParams = new URLSearchParams(window.location.search);
    if (uParams.get("yorum") === "1") {
      setTimeout(() => {
        const trigger = document.querySelector("[data-open-reviews]");
        if (trigger) trigger.click();
        const puan = uParams.get("puan");
        const ratingSel = document.querySelector('#review-form select[name="rating"], #review-rating');
        if (puan && ratingSel) ratingSel.value = puan;
      }, 450);
    }
  } catch {}
})();
