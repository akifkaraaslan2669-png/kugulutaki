import { loadCmsState, saveCmsState } from "./_lib/cms-defaults.js";
import { verifySessionCookie } from "./_lib/store.js";

function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

async function fetchShopierOrdersFull() {
  const pat = process.env.SHOPIER_PAT;
  if (!pat) return { connected: false, orders: [], customers: [] };

  try {
    const resp = await fetch("https://api.shopier.com/v1/orders?limit=100", {
      headers: { Authorization: `Bearer ${pat}`, Accept: "application/json" }
    });
    if (!resp.ok) return { connected: false, orders: [], customers: [] };
    const raw = await resp.json();
    const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [];

    const orders = list.map((o) => {
      const firstItem = Array.isArray(o.lineItems) && o.lineItems[0] ? o.lineItems[0] : null;
      const buyerName = [o.shippingInfo?.firstName, o.shippingInfo?.lastName].filter(Boolean).join(" ") ||
        [o.billingInfo?.firstName, o.billingInfo?.lastName].filter(Boolean).join(" ") ||
        o.buyerName ||
        "Müşteri";
      return {
        id: String(o.id || o.orderId || "-"),
        date: String(o.dateCreated || o.createdAt || "").slice(0, 10),
        customer: buyerName,
        email:
          o.shippingInfo?.email ||
          o.billingInfo?.email ||
          o.buyer?.email ||
          o.customer?.email ||
          o.buyerEmail ||
          o.email ||
          "",
        phone:
          o.shippingInfo?.phone ||
          o.billingInfo?.phone ||
          o.buyer?.phone ||
          o.customer?.phone ||
          o.buyerPhone ||
          o.phone ||
          "",
        city: o.shippingInfo?.city || o.billingInfo?.city || "-",
        product: firstItem?.title || o.productTitle || "Kuğu Kolye",
        qty: Number(firstItem?.quantity || 1) || 1,
        total: Number(o.totals?.total || o.totalAmount || o.price || 0) || 0,
        status: String(o.paymentStatus || o.status || "onaylandı")
      };
    });

    const custMap = new Map();
    for (const o of orders) {
      const key = `${o.customer}|${o.city}`;
      const prev = custMap.get(key) || { name: o.customer, city: o.city, orders: 0, totalSpent: 0, lastOrder: o.date };
      prev.orders += 1;
      prev.totalSpent = Number((prev.totalSpent + o.total).toFixed(2));
      if (o.date > prev.lastOrder) prev.lastOrder = o.date;
      custMap.set(key, prev);
    }

    return {
      connected: true,
      orders,
      customers: Array.from(custMap.values()).sort((a, b) => b.totalSpent - a.totalSpent)
    };
  } catch {
    return { connected: false, orders: [], customers: [] };
  }
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (!verifySessionCookie(req)) {
    return res.status(401).json({ error: "Yetkisiz erişim." });
  }

  if (req.method === "GET") {
    const [state, shopier] = await Promise.all([loadCmsState(), fetchShopierOrdersFull()]);
    return res.status(200).json({ state, shopier });
  }

  if (req.method === "POST") {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const action = String(body.action || "");
    const state = await loadCmsState();

    try {
      if (action === "upsert_product") {
        const p = body.product || {};
        const name = String(p.name || "").trim();
        if (!name) return res.status(400).json({ error: "Ürün adı boş olamaz." });

        const slug = slugify(p.slug || name) || `urun-${Date.now()}`;
        const id = p.id ? String(p.id) : slug;
        const idx = state.products.findIndex((x) => x.id === id);
        const existing = idx >= 0 ? state.products[idx] : null;

        const price = Math.max(0, Number(p.price) || 0);
        const oldPrice = Math.max(price, Number(p.oldPrice) || price);
        const discountPercent = oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
        const stock = Math.max(0, Number.parseInt(p.stock, 10) || 0);
        const images = Array.isArray(p.images) && p.images.length
          ? p.images.filter(Boolean).slice(0, 8)
          : existing?.images?.length
          ? existing.images
          : ["/public/images/silver-pink-studio.jpg"];
        const category = p.category === "gold" ? "gold" : "gumus";
        const defaultMetal = category === "gold" ? "Gold Renk Kaplama" : "Gümüş Renk Kaplama";
        const inStockVal =
          typeof p.inStock === "boolean"
            ? p.inStock && stock > 0
            : existing
            ? existing.inStock !== false && stock > 0
            : stock > 0;

        const record = {
          ...(existing || {}),
          id,
          sku: String(p.sku || existing?.sku || `KGL-${id.slice(0, 6).toUpperCase()}`),
          slug,
          name,
          shortName: String(p.shortName || existing?.shortName || name).slice(0, 40),
          subtitle: String(p.subtitle ?? existing?.subtitle ?? "").trim(),
          category,
          mainCategory: String(p.mainCategory || existing?.mainCategory || "kugulu-kolye"),
          stoneFilter: p.stoneFilter === "beyaz" ? "beyaz" : "pembe",
          metal: String(p.metal || existing?.metal || defaultMetal).trim(),
          stoneColor: String(p.stoneColor || existing?.stoneColor || "Zirkon Taşlı").trim(),
          swatchHex: String(p.swatchHex || existing?.swatchHex || "#C9A45C"),
          price,
          oldPrice,
          discountPercent,
          stock,
          inStock: inStockVal,
          published: p.published !== false,
          badge: String(p.badge || existing?.badge || "Özel Tasarım").trim(),
          shopierUrl: String(p.shopierUrl || existing?.shopierUrl || state.settings.shopierStoreUrl || "https://www.shopier.com/kugulutaki"),
          seoTitle: String(p.seoTitle || existing?.seoTitle || `${name} | Kuğulu Takı`),
          seoDescription: String(p.seoDescription || existing?.seoDescription || p.description || `${name} — Kuğulu Takı özel tasarım kuğu kolye.`),
          images,
          videos: Array.isArray(p.videos) ? p.videos : (existing?.videos || []),
          imageAlts: images.map((_, i) => (existing?.imageAlts && existing.imageAlts[i]) || `${name} - görünüm ${i + 1}`),
          description: String(p.description ?? existing?.description ?? "").trim(),
          highlights: Array.isArray(p.highlights) && p.highlights.length
            ? p.highlights
            : Array.isArray(existing?.highlights) && existing.highlights.length
            ? existing.highlights
            : [
                "Açıldığı an parlayan LED ışıklı siyah kadife kutu ücretsiz dahil",
                "Özel tasarım kişiselleştirilebilir hediye not kartı ücretsiz dahil",
                "Shopier 256-Bit SSL güvenli ödeme altyapısı"
              ],
          adminEdited: true
        };

        if (idx >= 0) {
          state.products[idx] = record;
        } else {
          state.products.push(record);
        }
        state.deletedProductIds = (state.deletedProductIds || []).filter((delId) => delId !== id);
        state.priceMigrationV3 = true;
        await saveCmsState(state);
        return res.status(200).json({ ok: true, product: record, state });
      }

      if (action === "bulk_update_prices") {
        const price = Math.max(0, Number(body.price) || 0);
        const oldPrice = Math.max(price, Number(body.oldPrice) || price);
        if (price <= 0) return res.status(400).json({ error: "Geçerli bir satış fiyatı girin." });
        const discountPercent = oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
        state.products = (state.products || []).map((p) => ({
          ...p,
          price,
          oldPrice,
          discountPercent,
          adminEdited: true
        }));
        state.priceMigrationV3 = true;
        await saveCmsState(state);
        return res.status(200).json({ ok: true, updatedCount: state.products.length, state });
      }

      if (action === "delete_product") {
        const id = String(body.id || "");
        state.products = state.products.filter((p) => p.id !== id);
        state.deletedProductIds = Array.from(new Set([...(state.deletedProductIds || []), id]));
        state.priceMigrationV3 = true;
        await saveCmsState(state);
        return res.status(200).json({ ok: true, state });
      }

      if (action === "update_stock") {
        const id = String(body.id || "");
        const prod = state.products.find((p) => p.id === id);
        if (!prod) return res.status(404).json({ error: "Ürün bulunamadı." });
        const nextStock = Math.max(0, Number.parseInt(body.stock, 10) || 0);
        prod.stock = nextStock;
        prod.inStock = Boolean(body.inStock) && nextStock > 0;
        prod.adminEdited = true;
        state.priceMigrationV3 = true;
        await saveCmsState(state);
        return res.status(200).json({ ok: true, state });
      }

      if (action === "save_categories") {
        if (!Array.isArray(body.categories)) return res.status(400).json({ error: "Geçersiz kategori listesi." });
        state.categories = body.categories.map((c, i) => ({
          id: slugify(c.id || c.name) || `kat-${i + 1}`,
          name: String(c.name || "").trim() || `Kategori ${i + 1}`,
          slug: String(c.slug || "/kugulu-kolye").replace(/\.html$/, ""),
          active: c.active !== false,
          order: i + 1
        }));
        state.priceMigrationV3 = true;
        await saveCmsState(state);
        return res.status(200).json({ ok: true, state });
      }

      if (action === "add_media") {
        const name = String(body.name || "Görsel").trim().slice(0, 60);
        const url = String(body.url || "").trim();
        if (!url) return res.status(400).json({ error: "Görsel verisi veya URL gerekli." });
        if (url.length > 450000) {
          return res.status(400).json({ error: "Görsel çok büyük (en fazla ~300 KB sıkıştırılmış)." });
        }
        const item = { id: `m_${Date.now()}`, name, url };
        state.media = [item, ...(state.media || [])];
        await saveCmsState(state);
        return res.status(200).json({ ok: true, item, state });
      }

      if (action === "delete_media") {
        const id = String(body.id || "");
        state.media = (state.media || []).filter((m) => m.id !== id);
        await saveCmsState(state);
        return res.status(200).json({ ok: true, state });
      }

      if (action === "save_homepage") {
        state.homepage = { ...state.homepage, ...(body.homepage || {}) };
        if (body.pages) state.pages = { ...state.pages, ...body.pages };
        await saveCmsState(state);
        return res.status(200).json({ ok: true, state });
      }

      if (action === "save_seo") {
        state.seo = { ...state.seo, ...(body.seo || {}) };
        await saveCmsState(state);
        return res.status(200).json({ ok: true, state });
      }

      if (action === "save_settings") {
        state.settings = { ...state.settings, ...(body.settings || {}) };
        await saveCmsState(state);
        return res.status(200).json({ ok: true, state });
      }

      if (action === "restore_backup") {
        const incoming = body.backup;
        if (!incoming || !Array.isArray(incoming.products)) {
          return res.status(400).json({ error: "Geçersiz yedek dosyası formatı." });
        }
        await saveCmsState(incoming);
        const fresh = await loadCmsState();
        return res.status(200).json({ ok: true, state: fresh });
      }

      return res.status(400).json({ error: "Bilinmeyen işlem." });
    } catch (err) {
      return res.status(500).json({ error: err.message || "Kayıt hatası." });
    }
  }

  return res.status(405).json({ error: "Method Not Allowed" });
}
