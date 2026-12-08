import { isRedisConfigured, redisPipeline, verifySessionCookie } from "./_lib/store.js";

const CERT_KEY = "kgl:certificates:v1";

async function loadCertificates() {
  if (!isRedisConfigured()) return [];
  try {
    const res = await redisPipeline([["GET", CERT_KEY]]);
    const raw = res?.[0]?.result;
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveCertificates(list) {
  if (!isRedisConfigured()) return false;
  await redisPipeline([["SET", CERT_KEY, JSON.stringify(list)]]);
  return true;
}

function generateRegistrationCode(list) {
  const yy = String(new Date().getFullYear()).slice(-2);
  let nextNum = list.length + 1;
  const existing = new Set(list.map((c) => String(c.code || "").toUpperCase()));
  let code = `KGL-${yy}-${String(nextNum).padStart(4, "0")}`;
  while (existing.has(code)) {
    nextNum += 1;
    code = `KGL-${yy}-${String(nextNum).padStart(4, "0")}`;
  }
  return code;
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    if (req.query.all === "1") {
      if (!verifySessionCookie(req)) {
        return res.status(401).json({ ok: false, error: "Yetkisiz erişim." });
      }
      const all = await loadCertificates();
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({ ok: true, certificates: all });
    }

    const code = String(req.query.code || req.query.kod || "").trim().toUpperCase();
    if (!code) {
      return res.status(400).json({ ok: false, error: "Sertifika tescil numarası girin." });
    }
    const all = await loadCertificates();
    const found = all.find(
      (c) =>
        String(c.code || "").toUpperCase() === code ||
        (c.orderId && String(c.orderId).toUpperCase() === code)
    );
    if (!found) {
      return res.status(404).json({ ok: false, error: "Bu tescil numarasına ait sertifika bulunamadı." });
    }
    res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=60");
    return res.status(200).json({ ok: true, certificate: found });
  }

  if (req.method === "POST") {
    const body = req.body || {};

    /* Public customer self-service submission from /sertifika-olustur */
    if (body.action === "customer_submit") {
      const orderId = String(body.orderId || "").replace(/[^a-zA-Z0-9-]/g, "").trim().slice(0, 32);
      const buyerName = String(body.buyerName || "").trim().slice(0, 60);
      const recipientName = String(body.recipientName || "").trim().slice(0, 60);
      const productName = String(body.productName || "Siyah & Beyaz Çift Kuğu Kalp Kolye").trim().slice(0, 90);
      const message = String(body.message || "").trim().slice(0, 260);
      const songUrl = String(body.songUrl || "").trim().slice(0, 300);

      if (orderId.length < 4) {
        return res.status(400).json({ ok: false, error: "Lütfen geçerli bir Shopier sipariş numarası girin." });
      }
      if (buyerName.length < 2 || recipientName.length < 2) {
        return res.status(400).json({ ok: false, error: "Sizin adınız ve hediye edilen kişinin adı zorunludur." });
      }

      const list = await loadCertificates();
      const existing = list.find((c) => c.orderId && String(c.orderId).toUpperCase() === orderId.toUpperCase());
      if (existing) {
        return res.status(200).json({ ok: true, certificate: existing, alreadyExists: true });
      }

      const code = generateRegistrationCode(list);
      const item = {
        code,
        orderId,
        buyerName,
        recipientName,
        productName,
        message,
        songUrl: songUrl.startsWith("http://") || songUrl.startsWith("https://") ? songUrl : "",
        date: new Date().toISOString().slice(0, 10),
        source: "customer",
        createdAt: new Date().toISOString()
      };
      list.unshift(item);
      await saveCertificates(list.slice(0, 1000));
      return res.status(201).json({ ok: true, certificate: item });
    }

    /* Admin-only actions below */
    if (!verifySessionCookie(req)) {
      return res.status(401).json({ ok: false, error: "Yetkisiz erişim." });
    }
    let list = await loadCertificates();

    if (body.action === "delete") {
      const code = String(body.code || "").trim().toUpperCase();
      list = list.filter((c) => String(c.code || "").toUpperCase() !== code);
      await saveCertificates(list);
      return res.status(200).json({ ok: true, certificates: list });
    }

    if (body.action === "create") {
      const buyerName = String(body.buyerName || "").trim().slice(0, 60);
      const recipientName = String(body.recipientName || "").trim().slice(0, 60);
      const productName = String(body.productName || "Siyah & Beyaz Çift Kuğu Kalp Kolye").trim().slice(0, 90);
      const message = String(body.message || "").trim().slice(0, 260);
      const songUrl = String(body.songUrl || "").trim().slice(0, 300);
      const orderId = String(body.orderId || "").replace(/[^a-zA-Z0-9-]/g, "").trim().slice(0, 32);
      const date = String(body.date || new Date().toISOString().slice(0, 10)).slice(0, 20);

      if (buyerName.length < 2 || recipientName.length < 2) {
        return res.status(400).json({ ok: false, error: "Alan kişi ve hediye edilen kişi adları zorunludur." });
      }

      const customCode = String(body.code || "").trim().toUpperCase();
      const code = customCode || generateRegistrationCode(list);

      const item = {
        code,
        orderId,
        buyerName,
        recipientName,
        productName,
        message,
        songUrl: songUrl.startsWith("http://") || songUrl.startsWith("https://") ? songUrl : "",
        date,
        source: "admin",
        createdAt: new Date().toISOString()
      };
      list.unshift(item);
      await saveCertificates(list.slice(0, 1000));
      return res.status(201).json({ ok: true, certificate: item, certificates: list });
    }

    return res.status(400).json({ ok: false, error: "Geçersiz işlem." });
  }

  return res.status(405).json({ ok: false, error: "Method not allowed" });
}
