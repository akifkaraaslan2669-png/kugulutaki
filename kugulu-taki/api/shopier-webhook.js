import { isRedisConfigured, redisPipeline, verifySessionCookie } from "./_lib/store.js";

const SENT_KEY = "kgl:cert_emails_sent:v1";

async function loadSentSet() {
  if (!isRedisConfigured()) return new Set();
  try {
    const res = await redisPipeline([["GET", SENT_KEY]]);
    const raw = res?.[0]?.result;
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr.map(String) : []);
  } catch {
    return new Set();
  }
}

async function saveSentSet(set) {
  if (!isRedisConfigured()) return;
  const arr = Array.from(set).slice(-1000);
  await redisPipeline([["SET", SENT_KEY, JSON.stringify(arr)]]);
}

function buildCertificateEmailHtml({ customerName, orderId }) {
  const formUrl = `https://www.kugulutaki.com/sertifika-olustur?siparis=${encodeURIComponent(orderId)}&ad=${encodeURIComponent(customerName)}`;
  return `<!DOCTYPE html>
<html lang="tr">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:24px;background:#0c0c0f;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f6efe2;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#141317;border:1px solid #c9a45c;border-radius:18px;overflow:hidden;">
    <tr>
      <td style="padding:32px 28px;text-align:center;">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.24em;text-transform:uppercase;color:#d8b979;font-weight:700;">KUĞULU TAKI • ÖMÜRLÜK SADAKAT</p>
        <h1 style="margin:0 0 12px;font-size:26px;font-weight:600;color:#ffffff;font-family:Georgia,serif;">Kuğu Sadakat Sertifikanız Hazır 🦢</h1>
        <p style="margin:0 0 18px;font-size:15px;line-height:1.7;color:#d8d0c4;">
          Merhaba <strong>${customerName}</strong>,<br/>
          <strong>#${orderId}</strong> numaralı Kuğulu Takı siparişiniz için çok teşekkür ederiz!
        </p>
        <p style="margin:0 0 24px;font-size:14px;line-height:1.7;color:#bfb7ab;">
          Kargonuza özel kalın kağıda basılacak <strong>Kuğu Sadakat Sertifikanızı</strong>, aşk notunuzu ve QR kod okutulduğunda açılacak <strong>size özel şarkıyı</strong> 15 saniyede aşağıdaki butondan oluşturabilirsiniz:
        </p>
        <a href="${formUrl}" style="display:inline-block;padding:15px 28px;border-radius:999px;background:#d8b979;color:#111111;font-weight:700;font-size:15px;text-decoration:none;">
          ✦ Sertifikamı &amp; Şarkımı Oluştur →
        </a>
        <p style="margin:24px 0 0;font-size:12px;color:#8e877c;line-height:1.6;">
          Buton açılmazsa bu bağlantıyı kopyalayabilirsiniz:<br/>
          <a href="${formUrl}" style="color:#d8b979;word-break:break-all;">${formUrl}</a>
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendCertificateEmail({ to, customerName, orderId }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, error: "RESEND_API_KEY henüz Vercel ortam değişkenlerine eklenmemiş." };
  }
  const from = process.env.RESEND_FROM || "Kuğulu Takı <sertifika@kugulutaki.com>";
  const resp = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: "🦢 Kuğu Sadakat Sertifikanızı Hazırlayın — Kuğulu Takı",
      html: buildCertificateEmailHtml({ customerName, orderId })
    })
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    return { ok: false, error: data?.message || `Resend hata: ${resp.status}` };
  }
  return { ok: true, id: data.id };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  /* GET ?action=sync — Vercel Cron or Admin trigger to email any new Shopier orders automatically */
  if (req.method === "GET") {
    const cronSecret = process.env.CRON_SECRET;
    const isCron = cronSecret && req.headers.authorization === `Bearer ${cronSecret}`;
    const isAdmin = verifySessionCookie(req);
    if (!isCron && !isAdmin) {
      return res.status(401).json({ ok: false, error: "Yetkisiz erişim." });
    }

    const pat = process.env.SHOPIER_PAT;
    if (!pat) return res.status(400).json({ ok: false, error: "SHOPIER_PAT tanımlı değil." });

    const resp = await fetch("https://api.shopier.com/v1/orders?limit=25", {
      headers: { Authorization: `Bearer ${pat}`, Accept: "application/json" }
    });
    if (!resp.ok) return res.status(502).json({ ok: false, error: "Shopier siparişleri alınamadı." });

    const raw = await resp.json();
    const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [];
    const sentSet = await loadSentSet();
    const results = [];

    for (const o of list) {
      const orderId = String(o.id || o.orderId || "").trim();
      const email = String(
        o.shippingInfo?.email ||
          o.billingInfo?.email ||
          o.buyer?.email ||
          o.customer?.email ||
          o.buyerEmail ||
          o.email ||
          ""
      ).trim();
      const customerName =
        [o.shippingInfo?.firstName, o.shippingInfo?.lastName].filter(Boolean).join(" ") ||
        o.buyerName ||
        "Değerli Müşterimiz";

      if (!orderId || !email || sentSet.has(orderId)) continue;

      const sent = await sendCertificateEmail({ to: email, customerName, orderId });
      if (sent.ok) {
        sentSet.add(orderId);
        results.push({ orderId, email, status: "sent" });
      } else {
        results.push({ orderId, email, status: "failed", error: sent.error });
      }
    }

    if (results.some((r) => r.status === "sent")) {
      await saveSentSet(sentSet);
    }
    return res.status(200).json({ ok: true, processed: results.length, results });
  }

  /* POST — either Admin manual send OR Shopier Webhook push */
  if (req.method === "POST") {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};

    /* 1. Admin manual button click from /admin */
    if (body.action === "send_email") {
      if (!verifySessionCookie(req)) {
        return res.status(401).json({ ok: false, error: "Yetkisiz erişim." });
      }
      const to = String(body.email || "").trim();
      const orderId = String(body.orderId || "").trim();
      const customerName = String(body.customerName || "Değerli Müşterimiz").trim();
      if (!to || !to.includes("@")) {
        return res.status(400).json({ ok: false, error: "Bu siparişte geçerli e-posta adresi bulunamadı." });
      }
      const sent = await sendCertificateEmail({ to, customerName, orderId });
      if (!sent.ok) return res.status(400).json(sent);

      const sentSet = await loadSentSet();
      if (orderId) {
        sentSet.add(orderId);
        await saveSentSet(sentSet);
      }
      return res.status(200).json({ ok: true, message: `${to} adresine sertifika maili gönderildi!` });
    }

    /* 2. Shopier Webhook (order.created) */
    const order = body.data || body.order || body;
    const orderId = String(order.id || order.orderId || order.platform_order_id || "").trim();
    const email = String(
      order.shippingInfo?.email ||
        order.billingInfo?.email ||
        order.buyer?.email ||
        order.customer?.email ||
        order.buyerEmail ||
        order.email ||
        ""
    ).trim();
    const customerName =
      [order.shippingInfo?.firstName, order.shippingInfo?.lastName].filter(Boolean).join(" ") ||
      order.buyerName ||
      "Değerli Müşterimiz";

    if (!orderId || !email) {
      return res.status(200).json({ ok: true, skipped: true, reason: "Sipariş ID veya e-posta bulunamadı." });
    }

    const sentSet = await loadSentSet();
    if (sentSet.has(orderId)) {
      return res.status(200).json({ ok: true, skipped: true, reason: "Bu sipariş için e-posta zaten gönderildi." });
    }

    const sent = await sendCertificateEmail({ to: email, customerName, orderId });
    if (sent.ok) {
      sentSet.add(orderId);
      await saveSentSet(sentSet);
    }
    return res.status(200).json({ ok: sent.ok, orderId, email, error: sent.error });
  }

  return res.status(405).json({ ok: false, error: "Method not allowed" });
}
