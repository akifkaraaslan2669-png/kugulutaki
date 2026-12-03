import { getIstanbulDateKey, isRedisConfigured, redisPipeline } from "./_lib/store.js";

function clean(val, max = 80) {
  return String(val || "")
    .replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ/._\-\s]/g, "")
    .trim()
    .slice(0, max);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  if (!isRedisConfigured()) {
    return res.status(202).json({ ok: true, persisted: false });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const type = clean(body.type, 24);
  const path = clean(body.path || "/", 120) || "/";
  const source = clean(body.source || "Doğrudan", 30) || "Doğrudan";
  const device = body.device === "Mobil" ? "Mobil" : "Masaüstü";
  const vid = clean(body.vid, 40);
  const sid = clean(body.sid, 40);
  const isNew = Boolean(body.isNew);
  const durationSec = Math.max(0, Math.min(3600, Number.parseInt(body.durationSec, 10) || 0));
  const productName = clean(body.productName, 80);

  // Anonim coğrafi bilgi (IP saklanmaz, sadece Vercel edge ülke/şehir başlığı toplulaştırılır)
  const country = clean(req.headers["x-vercel-ip-country"] || "TR", 8) || "TR";
  const cityRaw = req.headers["x-vercel-ip-city"] ? decodeURIComponent(String(req.headers["x-vercel-ip-city"])) : "Bilinmiyor";
  const city = clean(cityRaw, 40) || "Bilinmiyor";

  const day = getIstanbulDateKey();
  const nowSec = Math.floor(Date.now() / 1000);
  const activeId = vid || sid;
  const cmds = [];

  // Gerçek zamanlı aktif ziyaretçi: aynı kişi çık-gir yapsa da 1 sayılır, çıkınca anında düşer
  if (activeId) {
    if (type === "session_end") {
      cmds.push(["ZREM", "kgl:active_sessions", activeId]);
    } else {
      cmds.push(["ZADD", "kgl:active_sessions", String(nowSec), activeId]);
    }
    cmds.push(["ZREMRANGEBYSCORE", "kgl:active_sessions", "-inf", String(nowSec - 75)]);
  }

  if (type === "pageview") {
    cmds.push(["INCR", `kgl:d:${day}:pageviews`]);
    if (vid) {
      cmds.push(["SADD", `kgl:d:${day}:visitors`, vid]);
      cmds.push(["SADD", `kgl:d:${day}:${isNew ? "new_visitors" : "ret_visitors"}`, vid]);
    }
    cmds.push(["HINCRBY", `kgl:d:${day}:pages`, path, "1"]);
    cmds.push(["HINCRBY", `kgl:d:${day}:sources`, source, "1"]);
    cmds.push(["HINCRBY", `kgl:d:${day}:devices`, device, "1"]);
    cmds.push(["HINCRBY", `kgl:d:${day}:countries`, country, "1"]);
    cmds.push(["HINCRBY", `kgl:d:${day}:cities`, `${city} (${country})`, "1"]);
  } else if (type === "product_view" && productName) {
    cmds.push(["HINCRBY", `kgl:d:${day}:product_views`, productName, "1"]);
    cmds.push(["INCR", `kgl:d:${day}:total_product_views`]);
  } else if (type === "add_to_cart" && productName) {
    cmds.push(["INCR", `kgl:d:${day}:add_to_cart`]);
    cmds.push(["HINCRBY", `kgl:d:${day}:cart_products`, productName, "1"]);
  } else if (type === "checkout_click") {
    cmds.push(["INCR", `kgl:d:${day}:checkout_clicks`]);
  } else if (type === "session_end" && durationSec > 0) {
    cmds.push(["INCRBY", `kgl:d:${day}:duration_sum`, String(durationSec)]);
    cmds.push(["INCR", `kgl:d:${day}:duration_count`]);
  }

  try {
    if (cmds.length > 0) {
      await redisPipeline(cmds);
    }
    return res.status(200).json({ ok: true, persisted: true });
  } catch {
    return res.status(202).json({ ok: false, persisted: false });
  }
}
