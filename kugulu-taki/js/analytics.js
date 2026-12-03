/**
 * Kuğulu Takı — KVKK Uyumlu Anonim Ziyaretçi Analizi & GA4 Entegrasyonu
 * Kişisel veri (ad, telefon, e-posta, IP) toplamaz; yalnızca çerez onayı sonrası anonim istatistik üretir.
 */
(function () {
  "use strict";

  const CONSENT_KEY = "kugulutaki_analytics_consent_v1";
  const VISITOR_KEY = "kugulutaki_vid_v1";
  const SESSION_KEY = "kugulutaki_sid_v1";
  const config = window.SITE_CONFIG || {};

  let analyticsActive = false;
  let sessionStartMs = Date.now();
  let heartbeatTimer = null;

  function randomId(prefix) {
    return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
  }

  function getVisitorMeta() {
    let vid = null;
    let isNew = false;
    try {
      vid = localStorage.getItem(VISITOR_KEY);
      if (!vid) {
        vid = randomId("v");
        localStorage.setItem(VISITOR_KEY, vid);
        isNew = true;
      }
    } catch {
      vid = randomId("v");
      isNew = true;
    }

    let sid = null;
    try {
      sid = sessionStorage.getItem(SESSION_KEY);
      if (!sid) {
        sid = randomId("s");
        sessionStorage.setItem(SESSION_KEY, sid);
      }
    } catch {
      sid = randomId("s");
    }

    return { vid, sid, isNew };
  }

  function detectSource() {
    const params = new URLSearchParams(window.location.search);
    const utm = (params.get("utm_source") || "").toLowerCase();
    const ref = (document.referrer || "").toLowerCase();
    const combined = `${utm} ${ref}`;

    if (combined.includes("google.")) return "Google";
    if (combined.includes("instagram") || combined.includes("l.instagram")) return "Instagram";
    if (combined.includes("tiktok")) return "TikTok";
    if (!ref || ref.includes("kugulutaki.com") || ref.includes("localhost")) return "Doğrudan";
    return "Diğer";
  }

  function detectDevice() {
    return window.innerWidth <= 768 || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)
      ? "Mobil"
      : "Masaüstü";
  }

  function loadGA4() {
    const id = (config.ga4MeasurementId || "").trim();
    if (!id || window.__ga4Loaded) return;
    window.__ga4Loaded = true;

    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(s);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", id, { anonymize_ip: true });
  }

  function sendEvent(type, extra = {}) {
    if (!analyticsActive) return;
    const meta = getVisitorMeta();
    const payload = {
      type,
      path: window.location.pathname || "/",
      source: detectSource(),
      device: detectDevice(),
      vid: meta.vid,
      sid: meta.sid,
      isNew: meta.isNew,
      durationSec: Math.min(3600, Math.round((Date.now() - sessionStartMs) / 1000)),
      ...extra
    };

    try {
      const body = JSON.stringify(payload);
      if (navigator.sendBeacon && (type === "session_end" || type === "checkout_click")) {
        navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
      } else {
        fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          keepalive: true
        }).catch(() => {});
      }
    } catch {
      // ignore network failures on local preview
    }

    // Forward e-commerce events to GA4 if configured
    if (typeof window.gtag === "function") {
      if (type === "product_view" && extra.productName) {
        window.gtag("event", "view_item", {
          currency: "TRY",
          value: extra.price || 449,
          items: [{ item_id: extra.productId, item_name: extra.productName, price: extra.price || 449 }]
        });
      } else if (type === "add_to_cart" && extra.productName) {
        window.gtag("event", "add_to_cart", {
          currency: "TRY",
          value: extra.price || 449,
          items: [{ item_id: extra.productId, item_name: extra.productName, price: extra.price || 449 }]
        });
      } else if (type === "checkout_click" && extra.productName) {
        window.gtag("event", "begin_checkout", {
          currency: "TRY",
          value: extra.price || 449,
          items: [{ item_id: extra.productId, item_name: extra.productName, price: extra.price || 449 }]
        });
      }
    }
  }

  function startTracking() {
    if (analyticsActive) return;
    analyticsActive = true;
    sessionStartMs = Date.now();
    loadGA4();
    sendEvent("pageview");

    // Detect standalone product pages automatically
    if (window.location.pathname.startsWith("/urunler/") && Array.isArray(window.PRODUCTS)) {
      const match = window.PRODUCTS.find((p) => p.url === window.location.pathname);
      if (match) {
        sendEvent("product_view", { productId: match.id, productName: match.name, price: match.price });
      }
    }

    heartbeatTimer = setInterval(() => {
      if (document.visibilityState === "visible") {
        sendEvent("heartbeat");
      }
    }, 30000);

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        sendEvent("session_end");
      }
    });
  }

  function renderConsentBanner() {
    if (document.getElementById("kvkk-consent-bar")) return;
    const bar = document.createElement("div");
    bar.id = "kvkk-consent-bar";
    bar.className = "kvkk-banner";
    bar.setAttribute("role", "dialog");
    bar.setAttribute("aria-label", "Çerez ve KVKK Bildirimi");
    bar.innerHTML = `
      <div class="kvkk-banner-inner">
        <p>
          Sitemizi geliştirmek için kişisel veri toplamayan anonim analiz çerezleri kullanıyoruz.
          <a href="/gizlilik-politikasi.html">Gizlilik Politikası</a>
        </p>
        <div class="kvkk-banner-actions">
          <button type="button" class="kvkk-btn-decline" id="kvkk-decline">Sadece Zorunlu</button>
          <button type="button" class="kvkk-btn-accept" id="kvkk-accept">Kabul Et</button>
        </div>
      </div>
    `;
    document.body.appendChild(bar);

    document.getElementById("kvkk-accept").addEventListener("click", () => {
      try {
        localStorage.setItem(CONSENT_KEY, "accepted");
      } catch {}
      bar.remove();
      startTracking();
    });

    document.getElementById("kvkk-decline").addEventListener("click", () => {
      try {
        localStorage.setItem(CONSENT_KEY, "declined");
      } catch {}
      bar.remove();
    });
  }

  // Expose global tracker hook for app.js
  window.KuguluTrack = function (type, extra) {
    sendEvent(type, extra);
  };

  // Init on load
  let consent = null;
  try {
    consent = localStorage.getItem(CONSENT_KEY);
  } catch {}

  if (consent === "accepted") {
    startTracking();
  } else if (consent !== "declined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", renderConsentBanner);
    } else {
      renderConsentBanner();
    }
  }
})();
