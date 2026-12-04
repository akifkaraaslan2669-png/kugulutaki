import crypto from "node:crypto";
import {
  getIstanbulDateKey,
  isRedisConfigured,
  listDateKeys,
  redisPipeline,
  verifySessionCookie
} from "./_lib/store.js";

function parseHashReply(arr) {
  const obj = {};
  if (!Array.isArray(arr)) return obj;
  for (let i = 0; i < arr.length; i += 2) {
    obj[arr[i]] = Number(arr[i + 1]) || 0;
  }
  return obj;
}

function mergeCounts(target, source) {
  for (const [k, v] of Object.entries(source)) {
    target[k] = (target[k] || 0) + (Number(v) || 0);
  }
}

function topSorted(obj, limit = 10) {
  return Object.entries(obj)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, count]) => ({ name, count }));
}

function shiftDays(daysBack) {
  const now = new Date();
  now.setUTCDate(now.getUTCDate() - daysBack);
  return getIstanbulDateKey(now);
}

async function fetchRealShopierOrders(fromKey, toKey) {
  const pat = process.env.SHOPIER_PAT;
  if (!pat) {
    return {
      connected: false,
      orders: [],
      error: null
    };
  }

  try {
    const url = `https://api.shopier.com/v1/orders?limit=100&dateStart=${fromKey}T00:00:00+0300&dateEnd=${toKey}T23:59:59+0300`;
    const resp = await fetch(url, {
      headers: {
        Authorization: `Bearer ${pat}`,
        Accept: "application/json"
      }
    });

    if (!resp.ok) {
      return {
        connected: false,
        orders: [],
        error: `Shopier API yanıt kodu: ${resp.status}`
      };
    }

    const raw = await resp.json();
    const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [];

    // Yalnızca doğrulanmış / ödenmiş siparişler (iptal/iade/ödeme başarısız hariç)
    const verified = list.filter((o) => {
      const st = String(o.paymentStatus || o.status || "").toLowerCase();
      return st !== "canceled" && st !== "cancelled" && st !== "refunded" && st !== "failed" && st !== "unpaid";
    });

    return {
      connected: true,
      orders: verified,
      error: null
    };
  } catch (err) {
    return {
      connected: false,
      orders: [],
      error: err.message || "Shopier API bağlantı hatası"
    };
  }
}

function normalizePemPrivateKey(raw) {
  let k = String(raw || "").trim().replace(/^["']|["']$/g, "");
  // Base64 olarak tek satırda yapıştırılmışsa otomatik çöz
  if (k && !k.includes("BEGIN PRIVATE KEY")) {
    try {
      const decoded = Buffer.from(k, "base64").toString("utf8");
      if (decoded.includes("BEGIN PRIVATE KEY")) {
        k = decoded;
      }
    } catch {
      // ignore
    }
  }
  k = k.replace(/\\n/g, "\n").replace(/\r/g, "");
  if (!k.includes("\n") && k.includes("BEGIN PRIVATE KEY")) {
    const body = k
      .replace(/-----BEGIN PRIVATE KEY-----/, "")
      .replace(/-----END PRIVATE KEY-----/, "")
      .replace(/\s+/g, "");
    const lines = body.match(/.{1,64}/g) || [];
    k = `-----BEGIN PRIVATE KEY-----\n${lines.join("\n")}\n-----END PRIVATE KEY-----\n`;
  }
  return k;
}

async function fetchRealGscQueries(fromKey, toKey) {
  const clientEmail = (process.env.GSC_CLIENT_EMAIL || "").trim();
  const rawKey = process.env.GSC_PRIVATE_KEY;
  if (!clientEmail || !rawKey) {
    return { connected: false, rows: [], error: null };
  }

  try {
    const privateKey = normalizePemPrivateKey(rawKey);
    const now = Math.floor(Date.now() / 1000);
    const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
    const claim = Buffer.from(
      JSON.stringify({
        iss: clientEmail,
        scope: "https://www.googleapis.com/auth/webmasters.readonly",
        aud: "https://oauth2.googleapis.com/token",
        exp: now + 3600,
        iat: now
      })
    ).toString("base64url");

    const sig = crypto
      .createSign("RSA-SHA256")
      .update(`${header}.${claim}`)
      .sign(privateKey, "base64url");

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${header}.${claim}.${sig}`
    });
    if (!tokenRes.ok) {
      return { connected: false, rows: [], error: `Google Token hatası: ${tokenRes.status}` };
    }
    const { access_token } = await tokenRes.json();

    const candidates = [
      process.env.GSC_SITE_URL,
      "sc-domain:kugulutaki.com",
      "https://www.kugulutaki.com/",
      "https://kugulutaki.com/"
    ].filter(Boolean);

    let gscJson = null;
    let lastStatus = 0;
    for (const candidate of candidates) {
      const siteUrl = encodeURIComponent(candidate);
      const gscRes = await fetch(
        `https://www.googleapis.com/webmasters/v3/sites/${siteUrl}/searchAnalytics/query`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${access_token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            startDate: fromKey,
            endDate: toKey,
            dimensions: ["query"],
            rowLimit: 15
          })
        }
      );
      lastStatus = gscRes.status;
      if (gscRes.ok) {
        gscJson = await gscRes.json();
        break;
      }
    }

    if (!gscJson) {
      return { connected: false, rows: [], error: `GSC API hatası: ${lastStatus}` };
    }
    const rows = (gscJson.rows || []).map((r) => ({
      query: r.keys?.[0] || "",
      clicks: Math.round(r.clicks || 0),
      impressions: Math.round(r.impressions || 0),
      ctr: Number(((r.ctr || 0) * 100).toFixed(1)),
      position: Number((r.position || 0).toFixed(1))
    }));

    return { connected: true, rows, error: null };
  } catch (err) {
    return { connected: false, rows: [], error: err.message || "GSC bağlantı hatası" };
  }
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (!verifySessionCookie(req)) {
    return res.status(401).json({ error: "Yetkisiz erişim. Lütfen giriş yapın." });
  }

  const range = String(req.query.range || "7d");
  const todayKey = getIstanbulDateKey();

  let fromKey = shiftDays(6);
  let toKey = todayKey;

  if (range === "today") {
    fromKey = todayKey;
  } else if (range === "30d") {
    fromKey = shiftDays(29);
  } else if (range === "custom" && req.query.from && req.query.to) {
    fromKey = String(req.query.from).slice(0, 10);
    toKey = String(req.query.to).slice(0, 10);
  }

  const days = listDateKeys(fromKey, toKey);
  const redisConnected = isRedisConfigured();

  // Ziyaretçi verileri (yalnızca gerçek kayıtlar — sahte veri yok)
  let activeNow = 0;
  let totalPageviews = 0;
  let totalVisitors = 0;
  let newVisitors = 0;
  let returningVisitors = 0;
  let totalDurationSum = 0;
  let totalDurationCount = 0;
  let totalProductViews = 0;
  let totalAddToCart = 0;
  let totalCheckoutClicks = 0;

  const dailyVisitors = [];
  const pagesMap = {};
  const productViewsMap = {};
  const sourcesMap = { Google: 0, Instagram: 0, TikTok: 0, Doğrudan: 0, Diğer: 0 };
  const devicesMap = { Mobil: 0, Masaüstü: 0 };
  const countriesMap = {};
  const citiesMap = {};

  if (redisConnected) {
    const nowSec = Math.floor(Date.now() / 1000);
    const cmds = [
      ["ZREMRANGEBYSCORE", "kgl:active_sessions", "-inf", String(nowSec - 75)],
      ["ZCARD", "kgl:active_sessions"]
    ];

    for (const d of days) {
      cmds.push(["GET", `kgl:d:${d}:pageviews`]);
      cmds.push(["SCARD", `kgl:d:${d}:visitors`]);
      cmds.push(["SCARD", `kgl:d:${d}:new_visitors`]);
      cmds.push(["SCARD", `kgl:d:${d}:ret_visitors`]);
      cmds.push(["GET", `kgl:d:${d}:duration_sum`]);
      cmds.push(["GET", `kgl:d:${d}:duration_count`]);
      cmds.push(["GET", `kgl:d:${d}:total_product_views`]);
      cmds.push(["GET", `kgl:d:${d}:add_to_cart`]);
      cmds.push(["GET", `kgl:d:${d}:checkout_clicks`]);
      cmds.push(["HGETALL", `kgl:d:${d}:pages`]);
      cmds.push(["HGETALL", `kgl:d:${d}:product_views`]);
      cmds.push(["HGETALL", `kgl:d:${d}:sources`]);
      cmds.push(["HGETALL", `kgl:d:${d}:devices`]);
      cmds.push(["HGETALL", `kgl:d:${d}:countries`]);
      cmds.push(["HGETALL", `kgl:d:${d}:cities`]);
    }

    try {
      const results = await redisPipeline(cmds);
      activeNow = Number(results?.[1]?.result) || 0;

      const stride = 15;
      for (let i = 0; i < days.length; i++) {
        const base = 2 + i * stride;
        const pv = Number(results?.[base]?.result) || 0;
        const vis = Number(results?.[base + 1]?.result) || 0;
        const nv = Number(results?.[base + 2]?.result) || 0;
        const rv = Number(results?.[base + 3]?.result) || 0;
        const dSum = Number(results?.[base + 4]?.result) || 0;
        const dCnt = Number(results?.[base + 5]?.result) || 0;
        const prodV = Number(results?.[base + 6]?.result) || 0;
        const atc = Number(results?.[base + 7]?.result) || 0;
        const chk = Number(results?.[base + 8]?.result) || 0;

        totalPageviews += pv;
        totalVisitors += vis;
        newVisitors += nv;
        returningVisitors += rv;
        totalDurationSum += dSum;
        totalDurationCount += dCnt;
        totalProductViews += prodV;
        totalAddToCart += atc;
        totalCheckoutClicks += chk;

        dailyVisitors.push({ date: days[i], visitors: vis, pageviews: pv });

        mergeCounts(pagesMap, parseHashReply(results?.[base + 9]?.result));
        mergeCounts(productViewsMap, parseHashReply(results?.[base + 10]?.result));
        mergeCounts(sourcesMap, parseHashReply(results?.[base + 11]?.result));
        mergeCounts(devicesMap, parseHashReply(results?.[base + 12]?.result));
        mergeCounts(countriesMap, parseHashReply(results?.[base + 13]?.result));
        mergeCounts(citiesMap, parseHashReply(results?.[base + 14]?.result));
      }
    } catch {
      // keep zero values cleanly
    }
  } else {
    for (const d of days) {
      dailyVisitors.push({ date: d, visitors: 0, pageviews: 0 });
    }
  }

  // Gerçek Shopier siparişleri ve Google Search Console sorguları
  const [shopier, gsc] = await Promise.all([
    fetchRealShopierOrders(fromKey, toKey),
    fetchRealGscQueries(fromKey, toKey)
  ]);
  const dailyOrdersMap = Object.fromEntries(days.map((d) => [d, { orders: 0, revenue: 0 }]));
  const soldProductsMap = {};
  let totalOrders = 0;
  let totalRevenue = 0;

  for (const order of shopier.orders) {
    const amount = Number(order?.totals?.total || order?.totalAmount || order?.price || 0) || 0;
    const rawDate = String(order?.dateCreated || order?.createdAt || "");
    const dateKey = rawDate ? rawDate.slice(0, 10) : todayKey;

    totalOrders += 1;
    totalRevenue += amount;

    if (dailyOrdersMap[dateKey]) {
      dailyOrdersMap[dateKey].orders += 1;
      dailyOrdersMap[dateKey].revenue += amount;
    }

    const lineItems = Array.isArray(order?.lineItems) ? order.lineItems : [];
    if (lineItems.length > 0) {
      for (const item of lineItems) {
        const title = String(item?.title || item?.productTitle || "Kuğu Kolye");
        const qty = Number(item?.quantity || 1) || 1;
        soldProductsMap[title] = (soldProductsMap[title] || 0) + qty;
      }
    } else if (order?.productTitle) {
      soldProductsMap[order.productTitle] = (soldProductsMap[order.productTitle] || 0) + 1;
    }
  }

  const dailySales = days.map((d) => ({
    date: d,
    orders: dailyOrdersMap[d].orders,
    revenue: Number(dailyOrdersMap[d].revenue.toFixed(2))
  }));

  const avgDurationSec = totalDurationCount > 0 ? Math.round(totalDurationSum / totalDurationCount) : 0;
  const conversionRate = totalVisitors > 0 ? Number(((totalOrders / totalVisitors) * 100).toFixed(2)) : 0;
  const viewToBuyRate = totalProductViews > 0 ? Number(((totalOrders / totalProductViews) * 100).toFixed(2)) : 0;
  const cartAbandonRate =
    totalAddToCart > 0
      ? Number((Math.max(0, (totalAddToCart - totalOrders) / totalAddToCart) * 100).toFixed(1))
      : 0;

  return res.status(200).json({
    range: { type: range, from: fromKey, to: toKey },
    integrations: {
      redisConnected,
      shopierConnected: shopier.connected,
      shopierError: shopier.error,
      ga4Connected: Boolean(process.env.GA4_MEASUREMENT_ID),
      gscConnected: gsc.connected
    },
    visitors: {
      activeNow,
      totalVisitors,
      totalPageviews,
      newVisitors,
      returningVisitors,
      avgDurationSec,
      daily: dailyVisitors,
      topPages: topSorted(pagesMap, 8),
      topProducts: topSorted(productViewsMap, 8),
      sources: sourcesMap,
      devices: devicesMap,
      countries: topSorted(countriesMap, 8),
      cities: topSorted(citiesMap, 8)
    },
    sales: {
      totalOrders,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      addToCart: totalAddToCart,
      checkoutClicks: totalCheckoutClicks,
      conversionRate,
      viewToBuyRate,
      cartAbandonRate,
      daily: dailySales,
      topSoldProducts: topSorted(soldProductsMap, 8)
    },
    seo: {
      targetKeywords: [
        "Kuğulu Takı",
        "Kuğulu Kolye",
        "Kuğu Kolye",
        "Kuğu Kolye Modelleri",
        "Kuğulu Kolye Modelleri"
      ],
      queries: gsc.rows,
      gscError: gsc.error,
      gscNote: gsc.connected
        ? "Google Search Console canlı bağlı — gerçek gösterim, tıklama ve ortalama sıralama verileri aşağıda listelenir."
        : "Google Search Console gösterim, tıklama ve ortalama sıralama verileri için Google Cloud Service Account (GSC_CLIENT_EMAIL & GSC_PRIVATE_KEY) bağlantısı gereklidir."
    }
  });
}
