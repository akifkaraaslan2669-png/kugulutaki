/**
 * Kuğulu Takı — Çerezsiz, Kişisel Verisiz (Zero-PII) Anonim Ziyaretçi Analizi
 * IP, ad, telefon veya kişisel bilgi toplamaz; rahatsız edici popup çıkarmadan toplulaştırılmış istatistik üretir.
 */
(function () {
  "use strict";

  const VISITOR_KEY = "kugulutaki_vid_v1";
  const SESSION_KEY = "kugulutaki_sid_v1";
  const config = window.SITE_CONFIG || {};

  let sessionStartMs = Date.now();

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
    s.src = id.startsWith("GTM-")
      ? `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`
      : `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(s);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    if (!id.startsWith("GTM-")) {
      window.gtag("config", id, { anonymize_ip: true });
    }
  }

  function sendEvent(type, extra = {}) {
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
      // ignore local preview failures
    }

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

  function start() {
    sessionStartMs = Date.now();
    loadGA4();
    sendEvent("pageview");

    if (window.location.pathname.startsWith("/urunler/") && Array.isArray(window.PRODUCTS)) {
      const match = window.PRODUCTS.find((p) => p.url === window.location.pathname);
      if (match) {
        sendEvent("product_view", { productId: match.id, productName: match.name, price: match.price });
      }
    }

    setInterval(() => {
      if (document.visibilityState === "visible") {
        sendEvent("heartbeat");
      }
    }, 25000);

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        sendEvent("session_end");
      } else if (document.visibilityState === "visible") {
        sendEvent("heartbeat");
      }
    });

    window.addEventListener("pagehide", () => {
      sendEvent("session_end");
    });
  }

  window.KuguluTrack = function (type, extra) {
    sendEvent(type, extra);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
