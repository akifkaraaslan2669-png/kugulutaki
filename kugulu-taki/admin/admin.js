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
  const sidebarEl = document.getElementById("admin-sidebar");
  const sidebarToggleBtn = document.getElementById("sidebar-toggle-btn");
  const toastEl = document.getElementById("admin-toast");

  let activeRange = "7d";
  let customFrom = "";
  let customTo = "";
  let refreshTimer = null;
  let cmsState = null;
  let shopierData = { connected: false, orders: [], customers: [] };
  let editingPhotos = [];

  let visitorsChart = null;
  let salesChart = null;
  let sourcesChart = null;
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3200);
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* --------------------------------------------------------------------------
     Auth & Navigation
     -------------------------------------------------------------------------- */
  async function checkSession() {
    try {
      const res = await fetch("/api/admin-auth", { credentials: "same-origin" });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (!data.configured) {
        showLoginError("ADMIN_PASSWORD çevre değişkeni henüz Vercel'de tanımlı değil.");
        return;
      }
      if (data.authenticated) {
        enterDashboard();
      } else {
        showLogin();
      }
    } catch {
      showLoginError("Yönetim API'si yalnızca canlı Vercel sunucusunda çalışır.");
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
    loadCms();
    clearInterval(refreshTimer);
    refreshTimer = setInterval(loadAnalytics, 30000);
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    try {
      const res = await fetch("/api/admin-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password: passwordInput.value })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showLoginError(data.error || "Giriş başarısız.");
        return;
      }
      passwordInput.value = "";
      enterDashboard();
    } catch {
      showLoginError("Bağlantı hatası.");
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

  // 12-Module Sidebar Tabs
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.getAttribute("data-tab");
      document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      const target = document.getElementById(`tab-${tab}`);
      if (target) target.classList.add("active");
      if (sidebarEl) sidebarEl.classList.remove("open");
    });
  });

  if (sidebarToggleBtn && sidebarEl) {
    sidebarToggleBtn.addEventListener("click", () => sidebarEl.classList.toggle("open"));
  }

  /* --------------------------------------------------------------------------
     Analytics & Charts (Existing 4-Integration System Preserved)
     -------------------------------------------------------------------------- */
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

  refreshBtn.addEventListener("click", () => {
    loadAnalytics();
    loadCms();
    showToast("Veriler yenilendi.");
  });

  async function loadAnalytics() {
    let url = `/api/admin-analytics?range=${encodeURIComponent(activeRange)}`;
    if (activeRange === "custom" && customFrom && customTo) {
      url += `&from=${encodeURIComponent(customFrom)}&to=${encodeURIComponent(customTo)}`;
    }
    try {
      const res = await fetch(url, { credentials: "same-origin" });
      if (res.status === 401) return showLogin();
      const data = await res.json();
      renderAnalytics(data);
    } catch {}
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
    if (!items || !items.length) {
      el.innerHTML = `<li class="empty">${emptyText}</li>`;
      return;
    }
    el.innerHTML = items.map((i) => `<li><span>${esc(i.name)}</span><strong>${i.count}</strong></li>`).join("");
  }

  function renderAnalytics(data) {
    const { integrations, visitors, sales, range, seo } = data;
    document.getElementById("integration-strip").innerHTML = [
      { label: "Ziyaretçi DB (Redis)", ok: integrations.redisConnected, pending: "Redis Gerekli" },
      { label: "Shopier Sipariş API", ok: integrations.shopierConnected, pending: "SHOPIER_PAT Gerekli" },
      { label: "Google Analytics 4", ok: integrations.ga4Connected, pending: "GA4 ID Bekleniyor" },
      { label: "Search Console API", ok: integrations.gscConnected, pending: "GSC İzni Bekleniyor" }
    ]
      .map((i) => `<div class="status-badge"><span>${i.label}</span><span class="pill ${i.ok ? "ok" : "pending"}">${i.ok ? "Bağlı" : i.pending}</span></div>`)
      .join("");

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

    const devTotal = (visitors.devices.Mobil || 0) + (visitors.devices.Masaüstü || 0);
    const mobPct = devTotal > 0 ? Math.round(((visitors.devices.Mobil || 0) / devTotal) * 100) : 0;
    const deskPct = devTotal > 0 ? 100 - mobPct : 0;
    document.getElementById("device-bars").innerHTML = `
      <div><div class="device-row-head"><span>Mobil</span><strong>%${mobPct} (${visitors.devices.Mobil || 0})</strong></div><div class="bar-track"><div class="bar-fill" style="width:${mobPct}%"></div></div></div>
      <div><div class="device-row-head"><span>Masaüstü</span><strong>%${deskPct} (${visitors.devices.Masaüstü || 0})</strong></div><div class="bar-track"><div class="bar-fill" style="width:${deskPct}%"></div></div></div>
    `;

    renderStatList("countries-list", visitors.countries, "Henüz kayıt yok");
    renderStatList("cities-list", visitors.cities, "Henüz kayıt yok");
    renderStatList("top-pages-list", visitors.topPages, "Henüz sayfa verisi yok");
    renderStatList("top-viewed-products-list", visitors.topProducts, "Henüz ürün görüntüleme verisi yok");
    renderStatList("top-sold-products-list", sales.topSoldProducts, integrations.shopierConnected ? "Bu aralıkta onaylı satış yok" : "Shopier PAT bekleniyor");

    document.getElementById("gsc-note").textContent = seo.gscError
      ? `${seo.gscNote} (Hata detayı: ${seo.gscError})`
      : seo.gscNote;
    const kwEl = document.getElementById("keyword-chips");
    if (seo.queries && seo.queries.length > 0) {
      kwEl.innerHTML = seo.queries
        .map((q) => `<span class="keyword-chip">${esc(q.query)} • ${q.clicks} tık / ${q.impressions} gösterim (Sıra: ${q.position})</span>`)
        .join("");
    } else {
      kwEl.innerHTML = (seo.targetKeywords || []).map((kw) => `<span class="keyword-chip">${esc(kw)}</span>`).join("");
    }

    renderCharts(visitors, sales);
  }

  function renderCharts(visitors, sales) {
    if (typeof window.Chart === "undefined") return;
    const labels = visitors.daily.map((d) => d.date.slice(5));
    const opts = {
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
          { label: "Ziyaretçi", data: visitors.daily.map((d) => d.visitors), borderColor: "#d8b979", backgroundColor: "rgba(216,185,121,0.18)", fill: true, tension: 0.35 },
          { label: "Görüntüleme", data: visitors.daily.map((d) => d.pageviews), borderColor: "#e8a7c8", backgroundColor: "transparent", tension: 0.35 }
        ]
      },
      options: opts
    });

    if (salesChart) salesChart.destroy();
    salesChart = new Chart(document.getElementById("sales-chart"), {
      type: "bar",
      data: {
        labels,
        datasets: [
          { label: "Satış (TL)", data: sales.daily.map((d) => d.revenue), backgroundColor: "rgba(216,185,121,0.75)", borderRadius: 6 },
          { label: "Sipariş", data: sales.daily.map((d) => d.orders), backgroundColor: "rgba(74,222,128,0.7)", borderRadius: 6 }
        ]
      },
      options: opts
    });

    if (sourcesChart) sourcesChart.destroy();
    sourcesChart = new Chart(document.getElementById("sources-chart"), {
      type: "doughnut",
      data: {
        labels: Object.keys(visitors.sources),
        datasets: [{ data: Object.values(visitors.sources), backgroundColor: ["#d8b979", "#e8a7c8", "#7dd3fc", "#a78bfa", "#6b7280"], borderColor: "#131218", borderWidth: 2 }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { color: "#cfc8be", font: { size: 11 } } } } }
    });
  }

  /* --------------------------------------------------------------------------
     CMS Load & Save Helpers (Redis Persistent)
     -------------------------------------------------------------------------- */
  async function loadCms() {
    try {
      const res = await fetch("/api/cms", { credentials: "same-origin" });
      if (!res.ok) return;
      const data = await res.json();
      cmsState = data.state;
      shopierData = data.shopier || { connected: false, orders: [], customers: [] };
      renderAllCmsModules();
    } catch {}
  }

  async function postCms(payload) {
    const res = await fetch("/api/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data.error || "İşlem başarısız.");
      return null;
    }
    if (data.state) {
      cmsState = data.state;
      renderAllCmsModules();
    }
    return data;
  }

  function compressImageFile(file, maxDim = 900, quality = 0.8) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.round(img.width * scale);
          const h = Math.round(img.height * scale);
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          canvas.getContext("2d").drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function renderAllCmsModules() {
    if (!cmsState) return;
    renderProductsList();
    renderCategoriesList();
    renderOrdersAndCustomers();
    renderStockList();
    renderMediaGrid();
    populateForms();
  }

  /* Products CRUD */
  const editorCard = document.getElementById("product-editor-card");
  const editorForm = document.getElementById("product-editor-form");

  function renderProductsList() {
    const listEl = document.getElementById("cms-products-list");
    const products = cmsState.products || [];
    listEl.innerHTML = products
      .map(
        (p) => `
        <div class="cms-row-card">
          <div class="cms-row-left">
            <img src="${esc(p.images?.[0] || "/public/images/silver-pink-studio.jpg")}" alt="${esc(p.name)}" />
            <div>
              <strong>${esc(p.name)}</strong>
              <div class="cms-row-meta">${p.price} TL • Stok: ${p.stock ?? 0} • ${p.published !== false ? "🟢 Yayında" : "⚪ Gizli"} • /urun/${esc(p.slug)}</div>
            </div>
          </div>
          <div class="cms-row-actions">
            <a href="/urun/${esc(p.slug)}" target="_blank" class="btn-ghost-admin">Gör</a>
            <button type="button" class="btn-outline-gold" data-edit-product="${esc(p.id)}">Düzenle</button>
            <button type="button" class="btn-danger-ghost" data-delete-product="${esc(p.id)}">Sil</button>
          </div>
        </div>`
      )
      .join("");

    listEl.querySelectorAll("[data-edit-product]").forEach((b) =>
      b.addEventListener("click", () => openProductEditor(b.getAttribute("data-edit-product")))
    );
    listEl.querySelectorAll("[data-delete-product]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!confirm("Bu ürünü kalıcı olarak silmek istiyor musunuz?")) return;
        const ok = await postCms({ action: "delete_product", id: b.getAttribute("data-delete-product") });
        if (ok) showToast("Ürün silindi.");
      })
    );
  }

  function openProductEditor(id) {
    const p = id ? (cmsState.products || []).find((x) => x.id === id) : null;
    document.getElementById("product-editor-title").textContent = p ? `Düzenle: ${p.name}` : "Yeni Ürün Ekle";
    editorForm.reset();
    editorForm.id.value = p ? p.id : "";
    editorForm.name.value = p ? p.name : "";
    editorForm.slug.value = p ? p.slug : "";
    editorForm.subtitle.value = p ? p.subtitle || "" : "";
    editorForm.shopierUrl.value = p ? p.shopierUrl || "" : cmsState.settings?.shopierStoreUrl || "";
    editorForm.price.value = p ? p.price : 449;
    editorForm.oldPrice.value = p ? p.oldPrice || p.price : 549;
    editorForm.stock.value = p ? p.stock ?? 10 : 10;
    editorForm.category.value = p ? p.category || "gumus" : "gumus";
    editorForm.stoneFilter.value = p ? p.stoneFilter || "pembe" : "pembe";
    editorForm.published.checked = p ? p.published !== false : true;
    editorForm.description.value = p ? p.description || "" : "";
    editorForm.seoTitle.value = p ? p.seoTitle || "" : "";
    editorForm.seoDescription.value = p ? p.seoDescription || "" : "";

    const catSel = document.getElementById("product-category-select");
    catSel.innerHTML = (cmsState.categories || [])
      .map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`)
      .join("");
    if (p && p.mainCategory) catSel.value = p.mainCategory;

    editingPhotos = p && Array.isArray(p.images) ? [...p.images] : [];
    renderEditingPhotos();
    editorCard.hidden = false;
    editorCard.scrollIntoView({ behavior: "smooth" });
  }

  function renderEditingPhotos() {
    const el = document.getElementById("product-photo-list");
    el.innerHTML = editingPhotos
      .map(
        (url, i) => `
        <div class="photo-tile">
          <img src="${esc(url)}" alt="Foto ${i + 1}" />
          <div class="photo-tile-btns">
            <button type="button" data-move-left="${i}" title="Sola Al">←</button>
            <button type="button" data-move-right="${i}" title="Sağa Al">→</button>
            <button type="button" data-remove-photo="${i}" title="Sil">✕</button>
          </div>
        </div>`
      )
      .join("");

    el.querySelectorAll("[data-move-left]").forEach((b) =>
      b.addEventListener("click", () => {
        const i = Number(b.getAttribute("data-move-left"));
        if (i > 0) {
          [editingPhotos[i - 1], editingPhotos[i]] = [editingPhotos[i], editingPhotos[i - 1]];
          renderEditingPhotos();
        }
      })
    );
    el.querySelectorAll("[data-move-right]").forEach((b) =>
      b.addEventListener("click", () => {
        const i = Number(b.getAttribute("data-move-right"));
        if (i < editingPhotos.length - 1) {
          [editingPhotos[i + 1], editingPhotos[i]] = [editingPhotos[i], editingPhotos[i + 1]];
          renderEditingPhotos();
        }
      })
    );
    el.querySelectorAll("[data-remove-photo]").forEach((b) =>
      b.addEventListener("click", () => {
        editingPhotos.splice(Number(b.getAttribute("data-remove-photo")), 1);
        renderEditingPhotos();
      })
    );
  }

  document.getElementById("new-product-btn").addEventListener("click", () => openProductEditor(null));
  document.getElementById("cancel-product-btn").addEventListener("click", () => (editorCard.hidden = true));

  document.getElementById("product-photo-upload").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 860, 0.8);
      editingPhotos.push(dataUrl);
      renderEditingPhotos();
      showToast("Fotoğraf eklendi (kaydetmeyi unutmayın).");
    } catch {
      showToast("Fotoğraf işlenemedi.");
    }
    e.target.value = "";
  });

  document.getElementById("add-product-photo-url-btn").addEventListener("click", () => {
    const inp = document.getElementById("product-photo-url-input");
    const val = inp.value.trim();
    if (!val) return;
    editingPhotos.push(val);
    inp.value = "";
    renderEditingPhotos();
  });

  editorForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const product = {
      id: editorForm.id.value || undefined,
      name: editorForm.name.value.trim(),
      slug: editorForm.slug.value.trim(),
      subtitle: editorForm.subtitle.value.trim(),
      shopierUrl: editorForm.shopierUrl.value.trim(),
      price: Number(editorForm.price.value),
      oldPrice: Number(editorForm.oldPrice.value) || Number(editorForm.price.value),
      stock: Number(editorForm.stock.value) || 0,
      category: editorForm.category.value,
      stoneFilter: editorForm.stoneFilter.value,
      mainCategory: editorForm.mainCategory.value,
      published: editorForm.published.checked,
      description: editorForm.description.value.trim(),
      seoTitle: editorForm.seoTitle.value.trim(),
      seoDescription: editorForm.seoDescription.value.trim(),
      images: editingPhotos
    };
    const res = await postCms({ action: "upsert_product", product });
    if (res) {
      editorCard.hidden = true;
      showToast("Ürün kaydedildi ve canlı siteye yansıdı!");
    }
  });

  /* Categories */
  function renderCategoriesList() {
    const el = document.getElementById("categories-list");
    const cats = cmsState.categories || [];
    el.innerHTML = cats
      .map(
        (c, i) => `
        <div class="cms-row-card" data-cat-idx="${i}">
          <div class="form-row-2" style="flex:1">
            <input type="text" class="cat-name" value="${esc(c.name)}" placeholder="Kategori adı" />
            <input type="text" class="cat-slug" value="${esc(c.slug)}" placeholder="/kugulu-kolye.html" />
          </div>
          <div class="cms-row-actions">
            <label style="display:flex;align-items:center;gap:6px;font-size:0.8rem"><input type="checkbox" class="cat-active" ${c.active !== false ? "checked" : ""} /> Aktif</label>
            <button type="button" class="btn-danger-ghost" data-del-cat="${i}">Sil</button>
          </div>
        </div>`
      )
      .join("");

    el.querySelectorAll("[data-del-cat]").forEach((b) =>
      b.addEventListener("click", () => {
        cmsState.categories.splice(Number(b.getAttribute("data-del-cat")), 1);
        renderCategoriesList();
      })
    );
  }

  document.getElementById("add-category-btn").addEventListener("click", () => {
    cmsState.categories.push({ id: `kat-${Date.now()}`, name: "Yeni Kategori", slug: "/kugulu-kolye.html", active: true });
    renderCategoriesList();
  });

  document.getElementById("save-categories-btn").addEventListener("click", async () => {
    const rows = document.querySelectorAll("#categories-list [data-cat-idx]");
    const categories = Array.from(rows).map((r) => ({
      name: r.querySelector(".cat-name").value.trim(),
      slug: r.querySelector(".cat-slug").value.trim(),
      active: r.querySelector(".cat-active").checked
    }));
    const res = await postCms({ action: "save_categories", categories });
    if (res) showToast("Kategoriler kaydedildi.");
  });

  /* Orders & Customers */
  function renderOrdersAndCustomers() {
    const ordEl = document.getElementById("orders-tbody");
    const custEl = document.getElementById("customers-tbody");
    if (!shopierData.orders.length) {
      ordEl.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#a69f96">Henüz doğrulanmış Shopier siparişi yok.</td></tr>`;
    } else {
      ordEl.innerHTML = shopierData.orders
        .map(
          (o) => `<tr><td>#${esc(o.id)}</td><td>${esc(o.date)}</td><td>${esc(o.customer)}</td><td>${esc(o.city)}</td><td>${esc(o.product)} (x${o.qty})</td><td><strong>${o.total.toLocaleString("tr-TR")} TL</strong></td><td>${esc(o.status)}</td></tr>`
        )
        .join("");
    }
    if (!shopierData.customers.length) {
      custEl.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#a69f96">Henüz müşteri kaydı yok.</td></tr>`;
    } else {
      custEl.innerHTML = shopierData.customers
        .map(
          (c) => `<tr><td><strong>${esc(c.name)}</strong></td><td>${esc(c.city)}</td><td>${c.orders}</td><td><strong>${c.totalSpent.toLocaleString("tr-TR")} TL</strong></td><td>${esc(c.lastOrder)}</td></tr>`
        )
        .join("");
    }
  }

  /* Stock */
  function renderStockList() {
    const el = document.getElementById("stock-list");
    el.innerHTML = (cmsState.products || [])
      .map(
        (p) => `
        <div class="cms-row-card">
          <div class="cms-row-left">
            <img src="${esc(p.images?.[0] || "/public/images/silver-pink-studio.jpg")}" alt="${esc(p.name)}" />
            <div><strong>${esc(p.name)}</strong><div class="cms-row-meta">SKU: ${esc(p.sku || p.id)}</div></div>
          </div>
          <div class="cms-row-actions">
            <input type="number" min="0" value="${p.stock ?? 0}" style="width:84px;padding:7px;border-radius:8px;background:#131218;border:1px solid rgba(255,255,255,0.15);color:#f5efe6" data-stock-input="${esc(p.id)}" />
            <label style="display:flex;align-items:center;gap:5px;font-size:0.8rem"><input type="checkbox" data-stock-check="${esc(p.id)}" ${p.inStock !== false ? "checked" : ""} /> Stokta</label>
            <button type="button" class="btn-outline-gold" data-save-stock="${esc(p.id)}">Kaydet</button>
          </div>
        </div>`
      )
      .join("");

    el.querySelectorAll("[data-save-stock]").forEach((b) =>
      b.addEventListener("click", async () => {
        const id = b.getAttribute("data-save-stock");
        const stock = Number(el.querySelector(`[data-stock-input="${id}"]`).value) || 0;
        const inStock = el.querySelector(`[data-stock-check="${id}"]`).checked;
        const res = await postCms({ action: "update_stock", id, stock, inStock });
        if (res) showToast("Stok güncellendi.");
      })
    );
  }

  /* Media Library */
  function renderMediaGrid() {
    const el = document.getElementById("media-grid");
    el.innerHTML = (cmsState.media || [])
      .map(
        (m) => `
        <div class="media-card">
          <img src="${esc(m.url)}" alt="${esc(m.name)}" />
          <strong title="${esc(m.name)}">${esc(m.name)}</strong>
          <div class="photo-tile-btns">
            <button type="button" data-copy-media="${esc(m.url)}">URL Kopyala</button>
            <button type="button" data-del-media="${esc(m.id)}">Sil</button>
          </div>
        </div>`
      )
      .join("");

    el.querySelectorAll("[data-copy-media]").forEach((b) =>
      b.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(b.getAttribute("data-copy-media"));
          showToast("Görsel URL'si kopyalandı.");
        } catch {}
      })
    );
    el.querySelectorAll("[data-del-media]").forEach((b) =>
      b.addEventListener("click", async () => {
        const res = await postCms({ action: "delete_media", id: b.getAttribute("data-del-media") });
        if (res) showToast("Görsel silindi.");
      })
    );
  }

  document.getElementById("media-file-upload").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await compressImageFile(file, 960, 0.8);
      const res = await postCms({ action: "add_media", name: file.name, url });
      if (res) showToast("Fotoğraf kütüphaneye eklendi.");
    } catch {
      showToast("Fotoğraf yüklenemedi.");
    }
    e.target.value = "";
  });

  /* SEO, Homepage & Settings Forms */
  function populateForms() {
    const seoForm = document.getElementById("seo-form");
    if (seoForm && cmsState.seo) {
      seoForm.homeTitle.value = cmsState.seo.homeTitle || "";
      seoForm.homeDescription.value = cmsState.seo.homeDescription || "";
      seoForm.primaryKeyword.value = cmsState.seo.primaryKeyword || "";
      seoForm.ogImage.value = cmsState.seo.ogImage || "";
      const prev = document.getElementById("seo-og-preview");
      if (prev && cmsState.seo.ogImage) prev.src = cmsState.seo.ogImage;
    }

    const hpForm = document.getElementById("homepage-form");
    if (hpForm && cmsState.homepage) {
      hpForm.eyebrow.value = cmsState.homepage.eyebrow || "";
      hpForm.titleWhite.value = cmsState.homepage.titleWhite || "";
      hpForm.titleGold.value = cmsState.homepage.titleGold || "";
      hpForm.description.value = cmsState.homepage.description || "";
      hpForm.ctaText.value = cmsState.homepage.ctaText || "";
      hpForm.collectionTitle.value = cmsState.homepage.collectionTitle || "";
      hpForm.heroDesktopImage.value = cmsState.homepage.heroDesktopImage || "";
      hpForm.heroMobileImage.value = cmsState.homepage.heroMobileImage || "";
      hpForm.meaningTitle.value = cmsState.pages?.meaningTitle || "";
      hpForm.meaningLead.value = cmsState.pages?.meaningLead || "";
    }

    const stForm = document.getElementById("settings-form");
    if (stForm && cmsState.settings) {
      stForm.brandName.value = cmsState.settings.brandName || "";
      stForm.shopierStoreUrl.value = cmsState.settings.shopierStoreUrl || "";
      stForm.instagramHandle.value = cmsState.settings.instagramHandle || "";
      stForm.instagramUrl.value = cmsState.settings.instagramUrl || "";
      stForm.tiktokUrl.value = cmsState.settings.tiktokUrl || "";
      stForm.whatsappNumber.value = cmsState.settings.whatsappNumber || "";
      stForm.ga4MeasurementId.value = cmsState.settings.ga4MeasurementId || "";
    }
    runSeoHealthCheck();
    loadAdminReviews();
  }

  async function loadAdminReviews() {
    const el = document.getElementById("admin-reviews-list");
    if (!el) return;
    try {
      const res = await fetch("/api/reviews?all=1", { credentials: "same-origin" });
      if (!res.ok) return;
      const data = await res.json();
      const list = Array.isArray(data.reviews) ? data.reviews : [];
      if (list.length === 0) {
        el.innerHTML = `<p class="seo-panel-note">Henüz müşteri yorumu gönderilmedi. Müşteriler siteden yorum bıraktığında burada onayınıza düşer.</p>`;
        return;
      }
      el.innerHTML = list
        .map(
          (r) => `
          <div class="cms-row-card" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 14px;border:1px solid rgba(255,255,255,0.08);border-radius:12px;">
            <div>
              <strong>${esc(r.name)}</strong> • <span style="color:#d8b979">${"★".repeat(Number(r.rating) || 5)}</span> • <small style="color:#a69f96">${esc(r.productName || "")} (${esc(r.date || "")})</small>
              <p style="margin:6px 0 0;color:#e5e0d8;font-size:0.9rem;">${esc(r.comment)}</p>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <span class="status-pill ${r.approved ? "connected" : ""}" style="font-size:0.78rem;">${r.approved ? "Yayında" : "Onay Bekliyor"}</span>
              ${
                r.approved
                  ? `<button type="button" class="btn-ghost-admin" data-rev-action="hide" data-rev-id="${esc(r.id)}">Gizle</button>`
                  : `<button type="button" class="btn-gold-admin" data-rev-action="approve" data-rev-id="${esc(r.id)}">Onayla</button>`
              }
              <button type="button" class="btn-ghost-admin" data-rev-action="delete" data-rev-id="${esc(r.id)}">Sil</button>
            </div>
          </div>`
        )
        .join("");

      el.querySelectorAll("[data-rev-action]").forEach((btn) =>
        btn.addEventListener("click", async () => {
          const action = btn.getAttribute("data-rev-action");
          const id = btn.getAttribute("data-rev-id");
          const r2 = await fetch("/api/reviews", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action, id })
          });
          if (r2.ok) {
            showToast(action === "approve" ? "Yorum yayınlandı!" : action === "hide" ? "Yorum gizlendi." : "Yorum silindi.");
            loadAdminReviews();
          }
        })
      );
    } catch {}
  }

  const refreshReviewsBtn = document.getElementById("refresh-reviews-btn");
  if (refreshReviewsBtn) refreshReviewsBtn.addEventListener("click", loadAdminReviews);

  async function runSeoHealthCheck() {
    const sumEl = document.getElementById("seo-audit-summary");
    const listEl = document.getElementById("seo-audit-list");
    if (!sumEl || !listEl || !cmsState) return;

    const checks = [];
    const products = cmsState.products || [];
    const seo = cmsState.seo || {};

    if (!seo.homeTitle || seo.homeTitle.length > 65) {
      checks.push({ ok: false, label: "Ana sayfa SEO başlığı eksik veya 65 karakterden uzun", detail: `${(seo.homeTitle || "").length} kar.` });
    } else {
      checks.push({ ok: true, label: "Ana sayfa SEO başlığı ideal uzunlukta", detail: `${seo.homeTitle.length} kar.` });
    }

    if (!seo.homeDescription || seo.homeDescription.length > 165) {
      checks.push({ ok: false, label: "Ana sayfa meta açıklaması eksik veya 165 karakterden uzun", detail: `${(seo.homeDescription || "").length} kar.` });
    } else {
      checks.push({ ok: true, label: "Ana sayfa meta açıklaması ideal", detail: `${seo.homeDescription.length} kar.` });
    }

    const slugSet = new Set();
    const titleSet = new Set();
    let productIssues = 0;
    for (const p of products.filter((x) => x.published !== false)) {
      if (!p.slug) {
        checks.push({ ok: false, label: `${p.name}: URL slug eksik`, detail: "Ürün Yönetimi" });
        productIssues++;
      } else if (slugSet.has(p.slug)) {
        checks.push({ ok: false, label: `Kopya ürün URL slug tespit edildi: /urun/${p.slug}`, detail: "Hata" });
        productIssues++;
      } else {
        slugSet.add(p.slug);
      }

      const t = (p.seoTitle || p.name || "").trim();
      if (titleSet.has(t)) {
        checks.push({ ok: false, label: `Kopya ürün SEO başlığı: ${t}`, detail: "Benzersiz yapın" });
        productIssues++;
      } else {
        titleSet.add(t);
      }

      if (!p.images || p.images.length === 0) {
        checks.push({ ok: false, label: `${p.name}: Ürün fotoğrafı eksik`, detail: "Görsel ekleyin" });
        productIssues++;
      }
      if (!p.shopierUrl) {
        checks.push({ ok: false, label: `${p.name}: Shopier satın alma bağlantısı eksik`, detail: "Link ekleyin" });
        productIssues++;
      }
    }

    if (productIssues === 0) {
      checks.push({ ok: true, label: `Tüm yayındaki ürünler (${slugSet.size} adet) benzersiz URL, başlık, görsel ve Shopier linkine sahip`, detail: "Kusursuz" });
    }

    try {
      const [smRes, rbRes] = await Promise.all([fetch("/sitemap.xml"), fetch("/robots.txt")]);
      checks.push({ ok: smRes.ok, label: "Dinamik /sitemap.xml erişimi", detail: smRes.ok ? "200 OK" : `Hata ${smRes.status}` });
      checks.push({ ok: rbRes.ok, label: "/robots.txt erişimi", detail: rbRes.ok ? "200 OK" : `Hata ${rbRes.status}` });
    } catch {
      checks.push({ ok: false, label: "sitemap.xml / robots.txt kontrol edilemedi", detail: "Bağlantı hatası" });
    }

    const errors = checks.filter((c) => !c.ok).length;
    sumEl.textContent =
      errors === 0
        ? `Tüm teknik SEO kontrolleri başarılı (${checks.length}/${checks.length} sağlıklı).`
        : `${errors} adet SEO uyarısı tespit edildi — aşağıdan inceleyip düzeltebilirsiniz.`;

    listEl.innerHTML = checks
      .map(
        (c) => `<li><span>${c.ok ? "🟢" : "🔴"} ${esc(c.label)}</span><strong style="color:${c.ok ? "#4ade80" : "#f87171"}">${esc(c.detail)}</strong></li>`
      )
      .join("");
  }

  const runSeoAuditBtn = document.getElementById("run-seo-audit-btn");
  if (runSeoAuditBtn) runSeoAuditBtn.addEventListener("click", runSeoHealthCheck);

  document.getElementById("seo-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    const res = await postCms({
      action: "save_seo",
      seo: {
        homeTitle: f.homeTitle.value.trim(),
        homeDescription: f.homeDescription.value.trim(),
        primaryKeyword: f.primaryKeyword.value.trim(),
        ogImage: f.ogImage.value.trim()
      }
    });
    if (res) showToast("SEO ayarları kaydedildi.");
  });

  document.getElementById("homepage-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    const res = await postCms({
      action: "save_homepage",
      homepage: {
        eyebrow: f.eyebrow.value.trim(),
        titleWhite: f.titleWhite.value.trim(),
        titleGold: f.titleGold.value.trim(),
        description: f.description.value.trim(),
        ctaText: f.ctaText.value.trim(),
        collectionTitle: f.collectionTitle.value.trim(),
        heroDesktopImage: f.heroDesktopImage.value.trim(),
        heroMobileImage: f.heroMobileImage.value.trim()
      },
      pages: {
        meaningTitle: f.meaningTitle.value.trim(),
        meaningLead: f.meaningLead.value.trim()
      }
    });
    if (res) showToast("Ana sayfa ve içerikler canlıya kaydedildi!");
  });

  document.getElementById("settings-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    const res = await postCms({
      action: "save_settings",
      settings: {
        brandName: f.brandName.value.trim(),
        shopierStoreUrl: f.shopierStoreUrl.value.trim(),
        instagramHandle: f.instagramHandle.value.trim(),
        instagramUrl: f.instagramUrl.value.trim(),
        tiktokUrl: f.tiktokUrl.value.trim(),
        whatsappNumber: f.whatsappNumber.value.trim(),
        ga4MeasurementId: f.ga4MeasurementId.value.trim()
      }
    });
    if (res) showToast("Site ayarları kaydedildi.");
  });

  /* Backup & Restore */
  document.getElementById("download-backup-btn").addEventListener("click", () => {
    if (!cmsState) return;
    const blob = new Blob([JSON.stringify(cmsState, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `kugulutaki-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast("Veritabanı yedeği indirildi.");
  });

  document.getElementById("restore-backup-input").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const res = await postCms({ action: "restore_backup", backup: parsed });
      if (res) showToast("Yedek başarıyla geri yüklendi!");
    } catch {
      showToast("Geçersiz JSON yedek dosyası.");
    }
    e.target.value = "";
  });

  checkSession();
})();
