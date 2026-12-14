/* Kuğulu Takı — gece/gündüz teması + kış kar efekti
   <head> içinde senkron yüklenir (ilk boyamada titreme olmaması için). */
(function () {
  "use strict";
  var root = document.documentElement;
  var KEY = "kt-theme";
  var SNOW_KEY = "kt-snow";
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function stored(k) {
    try { return localStorage.getItem(k); } catch (e) { return null; }
  }
  function store(k, v) {
    try { localStorage.setItem(k, v); } catch (e) {}
  }
  function currentTheme() {
    var s = stored(KEY);
    if (s === "dark" || s === "light") return s;
    return mq && mq.matches ? "dark" : "light";
  }

  var metaTheme = null;
  var lightMeta = null;
  function applyTheme(t) {
    root.setAttribute("data-theme", t);
    root.setAttribute("data-snow", stored(SNOW_KEY) === "off" ? "off" : "on");
    if (!metaTheme) metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      if (lightMeta === null) lightMeta = metaTheme.getAttribute("content");
      metaTheme.setAttribute("content", t === "dark" ? "#05070c" : lightMeta);
    }
    syncButtons();
    if (typeof updateSnow === "function") updateSnow();
  }

  /* ---------- İlk boyama ---------- */
  root.setAttribute("data-theme", currentTheme());
  root.setAttribute("data-snow", stored(SNOW_KEY) === "off" ? "off" : "on");

  /* ---------- Düğmeler ---------- */
  var ICON_MOON =
    '<svg class="kt-icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
  var ICON_SUN =
    '<svg class="kt-icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var ICON_SNOW =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v20M4.2 7l15.6 10M19.8 7L4.2 17M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5M3 9.8l3.4.5-.9 3.3M21 9.8l-3.4.5.9 3.3M3 14.2l3.4-.5-.9-3.3M21 14.2l-3.4-.5.9-3.3"/></svg>';

  var themeBtn = null;
  var snowBtn = null;

  function syncButtons() {
    var dark = root.getAttribute("data-theme") === "dark";
    if (themeBtn) {
      themeBtn.setAttribute("aria-label", dark ? "Gündüz temasına geç" : "Gece temasına geç");
      themeBtn.setAttribute("title", dark ? "Gündüz teması" : "Gece teması");
      themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
    }
    if (snowBtn) {
      var on = root.getAttribute("data-snow") !== "off";
      snowBtn.setAttribute("aria-pressed", on ? "true" : "false");
      snowBtn.setAttribute("aria-label", on ? "Kar yağışını kapat" : "Kar yağışını aç");
      snowBtn.setAttribute("title", on ? "Karı kapat" : "Karı aç");
    }
  }

  function toggleTheme() {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    store(KEY, next);
    root.classList.add("theme-anim");
    applyTheme(next);
    setTimeout(function () { root.classList.remove("theme-anim"); }, 600);
  }
  function toggleSnow() {
    var on = root.getAttribute("data-snow") !== "off";
    store(SNOW_KEY, on ? "off" : "on");
    root.setAttribute("data-snow", on ? "off" : "on");
    syncButtons();
    updateSnow();
  }

  function mountButtons() {
    themeBtn = document.createElement("button");
    themeBtn.type = "button";
    themeBtn.className = "kt-theme-btn";
    themeBtn.innerHTML = ICON_MOON + ICON_SUN;
    themeBtn.addEventListener("click", toggleTheme);

    snowBtn = document.createElement("button");
    snowBtn.type = "button";
    snowBtn.className = "kt-snow-btn";
    snowBtn.innerHTML = ICON_SNOW;
    snowBtn.addEventListener("click", toggleSnow);

    var host = document.querySelector(".overlay-header-actions") || document.querySelector(".header-actions");
    if (!host) {
      var cart = document.querySelector(".overlay-header-inner > .overlay-cart-btn");
      if (cart && cart.parentNode) {
        host = document.createElement("div");
        host.className = "overlay-header-actions";
        cart.parentNode.insertBefore(host, cart);
        host.appendChild(cart);
      }
    }
    if (host) {
      host.insertBefore(snowBtn, host.firstChild);
      host.insertBefore(themeBtn, host.firstChild);
    } else {
      var box = document.createElement("div");
      box.className = "kt-floating-controls";
      box.appendChild(themeBtn);
      box.appendChild(snowBtn);
      document.body.appendChild(box);
    }
    syncButtons();
  }

  /* ---------- Kar ---------- */
  var canvas = null;
  var ctx = null;
  var flakes = [];
  var sprites = [];
  var W = 0;
  var H = 0;
  var dpr = 1;
  var rafId = 0;
  var last = 0;
  var wind = 0;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function drawCrystal(g, cx, cy, R, variant) {
    g.save();
    g.translate(cx, cy);
    g.strokeStyle = "rgba(240, 247, 255, 0.96)";
    g.fillStyle = "rgba(255, 255, 255, 0.98)";
    g.lineCap = "round";
    g.lineJoin = "round";
    g.shadowColor = "rgba(200, 225, 255, 0.55)";
    g.shadowBlur = 3;

    var arms = 6;
    g.lineWidth = variant === 0 ? 2.4 : 2.0;

    for (var k = 0; k < arms; k++) {
      g.save();
      g.rotate((Math.PI * 2 * k) / arms);

      /* Ana kol */
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -R);
      g.stroke();

      /* Dış V dalları */
      var b1 = R * 0.62;
      var l1 = R * (variant === 2 ? 0.34 : 0.28);
      g.beginPath();
      g.moveTo(-l1 * 0.72, -b1 - l1 * 0.55);
      g.lineTo(0, -b1);
      g.lineTo(l1 * 0.72, -b1 - l1 * 0.55);
      g.stroke();

      /* İç küçük V dalları (varyant 1 ve 2) */
      if (variant >= 1) {
        var b2 = R * 0.34;
        var l2 = R * 0.2;
        g.beginPath();
        g.moveTo(-l2 * 0.75, -b2 - l2 * 0.5);
        g.lineTo(0, -b2);
        g.lineTo(l2 * 0.75, -b2 - l2 * 0.5);
        g.stroke();
      }

      /* Uç kristal noktası (varyant 2) */
      if (variant === 2) {
        g.beginPath();
        g.arc(0, -R, 1.5, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }

    /* Merkez altıgen / yıldız çekirdeği */
    g.beginPath();
    g.arc(0, 0, variant === 0 ? 2.6 : 2.1, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  function makeSprites() {
    sprites = [];
    for (var i = 0; i < 3; i++) {
      var s = 64;
      var c = document.createElement("canvas");
      c.width = c.height = s;
      var g = c.getContext("2d");
      drawCrystal(g, s / 2, s / 2, 24, i);
      sprites.push(c);
    }
  }

  function flakeCount() {
    var n = Math.round(W / 18);
    if (W < 640) n = Math.round(W / 12);
    return Math.max(36, Math.min(n, 85));
  }

  function newFlake(initial) {
    var d = Math.random();
    d = d * d; /* çoğu küçük/ince, az sayıda biraz daha belirgin */
    var size = 5 + d * 9; /* 5px .. 14px arası küçük ve zarif kristaller */
    return {
      x: Math.random() * W,
      y: initial ? Math.random() * H : -size * 2,
      size: size,
      vy: 18 + d * 42 + Math.random() * 8,
      amp: 6 + Math.random() * 18,
      freq: 0.35 + Math.random() * 0.75,
      ph: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.9,
      a: 0.42 + d * 0.48,
      sp: Math.floor(Math.random() * sprites.length),
      drift: 0
    };
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = flakeCount();
    while (flakes.length < want) flakes.push(newFlake(true));
    if (flakes.length > want) flakes.length = want;
  }

  function frame(t) {
    rafId = requestAnimationFrame(frame);
    var dt = Math.min((t - last) / 1000, 0.05);
    last = t;
    if (!dt) return;
    wind = Math.sin(t / 5200) * 12 + Math.sin(t / 1900) * 4;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.vy * dt;
      f.ph += f.freq * dt;
      f.rot += f.vrot * dt;
      f.drift += wind * (0.35 + f.size / 18) * dt;
      var x = f.x + Math.sin(f.ph) * f.amp + f.drift;
      if (f.y - f.size > H || x < -30 || x > W + 30) {
        flakes[i] = newFlake(false);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = f.a;
      ctx.translate(x, f.y);
      ctx.rotate(f.rot);
      ctx.drawImage(sprites[f.sp], -f.size / 2, -f.size / 2, f.size, f.size);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function startSnow() {
    if (rafId || reduce) return;
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "kt-snow";
      canvas.setAttribute("aria-hidden", "true");
      document.body.appendChild(canvas);
      ctx = canvas.getContext("2d");
      makeSprites();
      var timer = 0;
      window.addEventListener("resize", function () {
        clearTimeout(timer);
        timer = setTimeout(resize, 150);
      });
    }
    resize();
    last = performance.now();
    rafId = requestAnimationFrame(frame);
  }
  function stopSnow() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    if (ctx) ctx.clearRect(0, 0, W, H);
  }

  function updateSnow() {
    var wanted =
      root.getAttribute("data-theme") === "dark" &&
      root.getAttribute("data-snow") !== "off" &&
      !document.hidden &&
      !reduce;
    if (wanted) startSnow();
    else stopSnow();
  }
  window.updateSnow = updateSnow;

  document.addEventListener("visibilitychange", updateSnow);

  if (mq) {
    var onSystem = function () {
      var s = stored(KEY);
      if (s !== "dark" && s !== "light") applyTheme(mq.matches ? "dark" : "light");
    };
    if (mq.addEventListener) mq.addEventListener("change", onSystem);
    else if (mq.addListener) mq.addListener(onSystem);
  }

  function ready() {
    mountButtons();
    applyTheme(currentTheme());
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
