(function () {
  "use strict";

  const loginScreen = document.getElementById("login-screen");
  const adminShell = document.getElementById("admin-shell");
  const loginForm = document.getElementById("login-form");
  const passwordInput = document.getElementById("admin-password");
  const loginError = document.getElementById("login-error");
  const logoutBtn = document.getElementById("logout-btn");
  const refreshBtn = document.getElementById("refresh-btn");
  const customRangeForm = document.getElementById("custom-range-form");
  const dateFromInput = document.getElementById("date-from");
  const dateToInput = document.getElementById("date-to");

  let activeRange = "7d";
  let customFrom = "";
  let customTo = "";
  let refreshTimer = null;

  let visitorsChart = null;
  let salesChart = null;
  let sourcesChart = null;

  async function checkSession() {
    try {
      const res = await fetch("/api/admin-auth", { credentials: "same-origin" });
      if (!res.ok) throw new Error("API erişilemedi");
      const data = await res.json();

      if (!data.configured) {
        showLoginError(
          "Yönetici şifresi henüz tanımlanmamış. Vercel → Settings → Environment Variables kısmına ADMIN_PASSWORD ekleyin."
        );
        return;
      }

      if (data.authenticated) {
        enterDashboard();
      } else {
        showLogin();
      }
    } catch {
      showLoginError(
        "Yönetim API'si yalnızca canlı Vercel sunucusunda (https://www.kugulutaki.com/admin/) çalışır."
      );
    }
  }

  function showLogin() {
    loginScreen.hidden = false;
    adminShell.hidden = true;
    clearInterval(refreshTimer);
  }

  function showLoginError(msg) {
    loginError.textContent = msg;
    loginError.hidden = false;
  }

  function enterDashboard() {
    loginScreen.hidden = true;
    adminShell.hidden = false;
    loadAnalytics();
    clearInterval(refreshTimer);
    refreshTimer = setInterval(loadAnalytics, 30000);
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    const password = passwordInput.value;

    try {
      const res = await fetch("/api/admin-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showLoginError(data.error || "Giriş başarısız.");
        return;
      }
      passwordInput.value = "";
      enterDashboard();
    } catch {
      showLoginError("Bağlantı hatası. Lütfen canlı site üzerinden tekrar deneyin.");
    }
  });

  logoutBtn.addEventListener("click", async () => {
    await fetch("/api/admin-auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ action: "logout" })
    }).catch(() => {});
    showLogin();
  });

  document.querySelectorAll(".range-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".range-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeRange = btn.getAttribute("data-range") || "7d";
      loadAnalytics();
    });
  });

  customRangeForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!dateFromInput.value || !dateToInput.value) return;
    document.querySelectorAll(".range-btn").forEach((b) => b.classList.remove("active"));
    activeRange = "custom";
    customFrom = dateFromInput.value;
    customTo = dateToInput.value;
    loadAnalytics();
  });

  refreshBtn.addEventListener("click", loadAnalytics);

  async function loadAnalytics() {
    let url = `/api/admin-analytics?range=${encodeURIComponent(activeRange)}`;
    if (activeRange === "custom" && customFrom && customTo) {
      url += `&from=${encodeURIComponent(customFrom)}&to=${encodeURIComponent(customTo)}`;
    }

    try {
      const res = await fetch(url, { credentials: "same-origin" });
      if (res.status === 401) {
        showLogin();
        return;
      }
      const data = await res.json();
      renderDashboard(data);
    } catch {
      // ignore transient error
    }
  }

  function formatDuration(sec) {
    if (!sec) return "0 sn";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m} dk ${s} sn` : `${s} sn`;
  }

  function renderStatList(elId, items, emptyText) {
    const el = document.getElementById(elId);
    if (!el) return;
    if (!items || items.length === 0) {
      el.innerHTML = `<li class="empty">${emptyText}</li>`;
      return;
    }
    el.innerHTML = items
      .map((item) => `<li><span>${escapeHtml(item.name)}</span><strong>${item.count}</strong></li>`)
      .join("");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function renderDashboard(data) {
    const { integrations, visitors, sales, range, seo } = data;

    // Status Badges
    const strip = document.getElementById("integration-strip");
    strip.innerHTML = [
      { label: "Ziyaretçi DB (Redis)", ok: integrations.redisConnected, pending: "Redis Gerekli" },
      { label: "Shopier Sipariş API", ok: integrations.shopierConnected, pending: "SHOPIER_PAT Gerekli" },
      { label: "Google Analytics 4", ok: integrations.ga4Connected, pending: "GA4 ID Bekleniyor" },
      { label: "Search Console API", ok: integrations.gscConnected, pending: "GSC İzni Bekleniyor" }
    ]
      .map(
        (item) => `
          <div class="status-badge">
            <span>${item.label}</span>
            <span class="pill ${item.ok ? "ok" : "pending"}">${item.ok ? "Bağlı" : item.pending}</span>
          </div>
        `
      )
      .join("");

    // KPIs
    document.getElementById("header-active-now").textContent = String(visitors.activeNow);
    document.getElementById("kpi-active").textContent = String(visitors.activeNow);
    document.getElementById("kpi-visitors").textContent = visitors.totalVisitors.toLocaleString("tr-TR");
    document.getElementById("kpi-new-ret").textContent = `Yeni: ${visitors.newVisitors} • Geri Dönen: ${visitors.returningVisitors}`;
    document.getElementById("kpi-pageviews").textContent = visitors.totalPageviews.toLocaleString("tr-TR");
    document.getElementById("kpi-duration").textContent = `Ort. Süre: ${formatDuration(visitors.avgDurationSec)}`;
    document.getElementById("kpi-orders").textContent = sales.totalOrders.toLocaleString("tr-TR");
    document.getElementById("kpi-conversion").textContent = `Dönüşüm: %${sales.conversionRate}`;
    document.getElementById("kpi-revenue").textContent = `${sales.totalRevenue.toLocaleString("tr-TR")} TL`;
    document.getElementById("kpi-cart").textContent = String(sales.addToCart);
    document.getElementById("kpi-abandon").textContent = `Sepet Terk: %${sales.cartAbandonRate} • Ürün→Al: %${sales.viewToBuyRate}`;
    document.getElementById("chart-range-label").textContent = `${range.from} → ${range.to}`;

    // Device Bars
    const devTotal = (visitors.devices.Mobil || 0) + (visitors.devices.Masaüstü || 0);
    const mobPct = devTotal > 0 ? Math.round(((visitors.devices.Mobil || 0) / devTotal) * 100) : 0;
    const deskPct = devTotal > 0 ? 100 - mobPct : 0;
    document.getElementById("device-bars").innerHTML = `
      <div>
        <div class="device-row-head"><span>Mobil</span><strong>%${mobPct} (${visitors.devices.Mobil || 0})</strong></div>
        <div class="bar-track"><div class="bar-fill" style="width:${mobPct}%"></div></div>
      </div>
      <div>
        <div class="device-row-head"><span>Masaüstü</span><strong>%${deskPct} (${visitors.devices.Masaüstü || 0})</strong></div>
        <div class="bar-track"><div class="bar-fill" style="width:${deskPct}%"></div></div>
      </div>
    `;

    renderStatList("countries-list", visitors.countries, "Henüz kayıt yok");
    renderStatList("cities-list", visitors.cities, "Henüz kayıt yok");
    renderStatList("top-pages-list", visitors.topPages, "Henüz sayfa verisi yok");
    renderStatList("top-viewed-products-list", visitors.topProducts, "Henüz ürün görüntüleme verisi yok");
    renderStatList("top-sold-products-list", sales.topSoldProducts, integrations.shopierConnected ? "Bu aralıkta onaylı satış yok" : "Shopier PAT bağlantısı bekleniyor");

    // SEO panel
    document.getElementById("gsc-note").textContent = seo.gscError
      ? `${seo.gscNote} (Hata detayı: ${seo.gscError})`
      : seo.gscNote;
    const kwEl = document.getElementById("keyword-chips");
    if (seo.queries && seo.queries.length > 0) {
      kwEl.innerHTML = seo.queries
        .map(
          (q) =>
            `<span class="keyword-chip">${escapeHtml(q.query)} • ${q.clicks} tık / ${q.impressions} gösterim (Sıra: ${q.position})</span>`
        )
        .join("");
    } else {
      kwEl.innerHTML = (seo.targetKeywords || [])
        .map((kw) => `<span class="keyword-chip">${escapeHtml(kw)}</span>`)
        .join("");
    }

    renderCharts(visitors, sales);
  }

  function renderCharts(visitors, sales) {
    if (typeof window.Chart === "undefined") return;

    const labels = visitors.daily.map((d) => d.date.slice(5));
    const visData = visitors.daily.map((d) => d.visitors);
    const pvData = visitors.daily.map((d) => d.pageviews);
    const revData = sales.daily.map((d) => d.revenue);
    const ordData = sales.daily.map((d) => d.orders);

    const commonOpts = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: "#cfc8be", font: { size: 11 } } } },
      scales: {
        x: { ticks: { color: "#a69f96" }, grid: { color: "rgba(255,255,255,0.05)" } },
        y: { beginAtZero: true, ticks: { color: "#a69f96" }, grid: { color: "rgba(255,255,255,0.05)" } }
      }
    };

    if (visitorsChart) visitorsChart.destroy();
    visitorsChart = new Chart(document.getElementById("visitors-chart"), {
      type: "line",
      data: {
        labels,
        datasets: [
          { label: "Ziyaretçi", data: visData, borderColor: "#d8b979", backgroundColor: "rgba(216,185,121,0.18)", fill: true, tension: 0.35 },
          { label: "Sayfa Görüntüleme", data: pvData, borderColor: "#e8a7c8", backgroundColor: "transparent", tension: 0.35 }
        ]
      },
      options: commonOpts
    });

    if (salesChart) salesChart.destroy();
    salesChart = new Chart(document.getElementById("sales-chart"), {
      type: "bar",
      data: {
        labels,
        datasets: [
          { label: "Satış (TL)", data: revData, backgroundColor: "rgba(216,185,121,0.75)", borderRadius: 6 },
          { label: "Sipariş Adedi", data: ordData, backgroundColor: "rgba(74,222,128,0.7)", borderRadius: 6 }
        ]
      },
      options: commonOpts
    });

    const srcLabels = Object.keys(visitors.sources);
    const srcValues = Object.values(visitors.sources);

    if (sourcesChart) sourcesChart.destroy();
    sourcesChart = new Chart(document.getElementById("sources-chart"), {
      type: "doughnut",
      data: {
        labels: srcLabels,
        datasets: [
          {
            data: srcValues,
            backgroundColor: ["#d8b979", "#e8a7c8", "#7dd3fc", "#a78bfa", "#6b7280"],
            borderColor: "#131218",
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: "bottom", labels: { color: "#cfc8be", font: { size: 11 } } } }
      }
    });
  }

  checkSession();
})();
