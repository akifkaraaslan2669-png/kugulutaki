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

function hasCertificateOption(order) {
  const haystack = JSON.stringify({
    title: order.productTitle || "",
    note: order.note || order.orderNote || order.buyerNote || "",
    items: order.lineItems || []
  }).toLocaleLowerCase("tr-TR");
  return haystack.includes("sertifika");
}

function buildCertificateEmailHtml({ customerName, orderId }) {
  const formUrl = `https://www.kugulutaki.com/sertifika-olustur?siparis=${encodeURIComponent(orderId)}&ad=${encodeURIComponent(customerName)}`;
  const logoUrl = "https://www.kugulutaki.com/public/images/logo.png?v=10";
  return `<!DOCTYPE html>
<html lang="tr">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:28px 16px;background-color:#f4f0e8;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#1f1d1a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background-color:#ffffff;border:1px solid #e2d5bd;border-radius:16px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,0.06);">
    <tr>
      <td style="background-color:#111114;padding:30px 28px 24px;text-align:center;border-bottom:2px solid #c9a45c;">
        <img src="${logoUrl}" alt="Kuğulu Takı" width="60" height="60" style="display:block;margin:0 auto 12px;border:0;outline:none;" />
        <p style="margin:0;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:#d8b979;font-weight:700;">KUĞULU TAKI &bull; FINE SWAN JEWELRY</p>
      </td>
    </tr>
    <tr>
      <td style="padding:36px 32px 32px;text-align:center;">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:2.4px;text-transform:uppercase;color:#a58240;font-weight:700;">ÖMÜRLÜK SADAKAT SERTİFİKASI</p>
        <h1 style="margin:0 0 18px;font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:normal;line-height:1.25;color:#141311;">
          Sertifikanızı Kişiselleştirin
        </h1>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.75;color:#3d3832;">
          Merhaba <strong>${customerName}</strong>,<br/>
          <strong>#${orderId}</strong> numaralı Kuğulu Takı siparişiniz ve Kuğu Sadakat Sertifikası seçiminiz için teşekkür ederiz.
        </p>
        <p style="margin:0 0 28px;font-size:14px;line-height:1.75;color:#665e54;">
          Kargonuza özel kalın kağıda basılacak <strong>Kuğu Sadakat Sertifikanız</strong>, kişisel aşk notunuz ve QR kod okutulduğunda açılacak <strong>size özel şarkı</strong> için 15 saniyede bilgilerinizi girebilirsiniz:
        </p>
        <a href="${formUrl}" style="display:inline-block;padding:15px 34px;border-radius:999px;background-color:#111114;color:#e6c989;font-size:14px;font-weight:700;letter-spacing:0.4px;text-decoration:none;border:1px solid #c9a45c;">
          ✦ Sertifikamı &amp; Şarkımı Oluştur →
        </a>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:28px;border-top:1px solid #ece5d8;">
          <tr>
            <td style="padding-top:18px;font-size:12px;line-height:1.65;color:#8c8275;text-align:center;">
              Buton açılmazsa bu bağlantıyı tarayıcınıza yapıştırabilirsiniz:<br/>
              <a href="${formUrl}" style="color:#9e7a36;word-break:break-all;text-decoration:underline;">${formUrl}</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="background-color:#faf7f1;padding:16px 24px;text-align:center;font-size:11px;color:#948a7d;border-top:1px solid #eee6d9;">
        Kuğulu Takı &bull; <a href="https://www.kugulutaki.com" style="color:#8c6d32;text-decoration:none;">www.kugulutaki.com</a> &bull; @kugulutaki
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildReviewEmailHtml({ customerName, orderId, productName }) {
  const safeProd = productName || "Kuğu Kolye";
  const baseUrl = `https://www.kugulutaki.com/?yorum=1&urun=${encodeURIComponent(safeProd)}`;
  const logoUrl = "https://www.kugulutaki.com/public/images/logo.png?v=10";
  return `<!DOCTYPE html>
<html lang="tr">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:28px 16px;background-color:#f4f0e8;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#1f1d1a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background-color:#ffffff;border:1px solid #e2d5bd;border-radius:16px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,0.06);">
    <tr>
      <td style="background-color:#111114;padding:30px 28px 24px;text-align:center;border-bottom:2px solid #c9a45c;">
        <img src="${logoUrl}" alt="Kuğulu Takı" width="60" height="60" style="display:block;margin:0 auto 12px;border:0;outline:none;" />
        <p style="margin:0;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:#d8b979;font-weight:700;">KUĞULU TAKI &bull; MÜŞTERİ DENEYİMİ</p>
      </td>
    </tr>
    <tr>
      <td style="padding:36px 32px 32px;text-align:center;">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:2.4px;text-transform:uppercase;color:#a58240;font-weight:700;">GÖRÜŞÜNÜZ BİZİM İÇİN ÇOK DEĞERLİ</p>
        <h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:27px;font-weight:normal;line-height:1.25;color:#141311;">
          Siparişinizi Nasıl Buldunuz?
        </h1>
        <p style="margin:0 0 14px;font-size:15px;line-height:1.75;color:#3d3832;">
          Merhaba <strong>${customerName}</strong>,<br/>
          <strong>${safeProd}</strong> (#${orderId}) siparişinizi güzel günlerde kullanmanızı dileriz.
        </p>
        <p style="margin:0 0 22px;font-size:14px;line-height:1.7;color:#665e54;">
          Kuğulu Takı deneyiminize kaç yıldız verirsiniz? Yıldızlara tıklayıp kısa yorumunuzu paylaşabilirsiniz:
        </p>
        <div style="margin:0 0 26px;font-size:32px;letter-spacing:6px;">
          <a href="${baseUrl}&puan=1" style="color:#d4af37;text-decoration:none;">★</a>
          <a href="${baseUrl}&puan=2" style="color:#d4af37;text-decoration:none;">★</a>
          <a href="${baseUrl}&puan=3" style="color:#d4af37;text-decoration:none;">★</a>
          <a href="${baseUrl}&puan=4" style="color:#d4af37;text-decoration:none;">★</a>
          <a href="${baseUrl}&puan=5" style="color:#d4af37;text-decoration:none;">★</a>
        </div>
        <a href="${baseUrl}&puan=5" style="display:inline-block;padding:15px 34px;border-radius:999px;background-color:#111114;color:#e6c989;font-size:14px;font-weight:700;letter-spacing:0.4px;text-decoration:none;border:1px solid #c9a45c;">
          ★ Puan Ver &amp; Yorum Yaz →
        </a>
      </td>
    </tr>
    <tr>
      <td style="background-color:#faf7f1;padding:16px 24px;text-align:center;font-size:11px;color:#948a7d;border-top:1px solid #eee6d9;">
        Kuğulu Takı &bull; <a href="https://www.kugulutaki.com" style="color:#8c6d32;text-decoration:none;">www.kugulutaki.com</a> &bull; @kugulutaki
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendResendEmail({ to, subject, html }) {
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
    body: JSON.stringify({ from, to: [to], subject, html })
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    return { ok: false, error: data?.message || `Resend hata: ${resp.status}` };
  }
  return { ok: true, id: data.id };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  /* GET ?action=sent_list — Admin paneli hangi siparişlere mail gittiğini görüp butonları kilitler */
  if (req.method === "GET" && req.query.action === "sent_list") {
    if (!verifySessionCookie(req)) {
      return res.status(401).json({ ok: false, error: "Yetkisiz erişim." });
    }
    const sentSet = await loadSentSet();
    return res.status(200).json({ ok: true, sent: Array.from(sentSet) });
  }

  /* GET ?action=sync — ONLY emails orders that selected the +50 TL Sertifika option */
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
      if (!hasCertificateOption(o)) continue;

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

      if (!orderId || !email || sentSet.has(orderId) || sentSet.has(`certificate:${orderId}`)) continue;

      const sent = await sendResendEmail({
        to: email,
        subject: "Kuğu Sadakat Sertifikanızı Hazırlayın — Kuğulu Takı",
        html: buildCertificateEmailHtml({ customerName, orderId })
      });
      if (sent.ok) {
        sentSet.add(orderId);
        sentSet.add(`certificate:${orderId}`);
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

  /* POST — Admin manual send (certificate OR review) OR Shopier Webhook push */
  if (req.method === "POST") {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};

    /* 1. Admin manual button click from /admin */
    if (body.action === "send_email") {
      if (!verifySessionCookie(req)) {
        return res.status(401).json({ ok: false, error: "Yetkisiz erişim." });
      }
      const to = String(body.email || "").trim();
      const orderId = String(body.orderId || "TEST01").trim();
      const customerName = String(body.customerName || "Değerli Müşterimiz").trim();
      const productName = String(body.productName || "Siyah & Beyaz Çift Kuğu Kalp Kolye").trim();
      const emailType = body.type === "review" ? "review" : "certificate";

      if (!to || !to.includes("@")) {
        return res.status(400).json({ ok: false, error: "Bu siparişte geçerli e-posta adresi bulunamadı." });
      }

      const isTest = orderId === "TEST01";
      const sentSet = await loadSentSet();
      const lockKey = `${emailType}:${orderId}`;
      const legacyCertLock = emailType === "certificate" && sentSet.has(orderId);

      /* Spam koruması: Gerçek siparişlere aynı mail tipi asla 2. kez gönderilmez */
      if (!isTest && (sentSet.has(lockKey) || legacyCertLock)) {
        return res.status(409).json({
          ok: false,
          alreadySent: true,
          error: "⚠️ Spam koruması: Bu siparişe bu e-posta zaten gönderildi!"
        });
      }

      /* Test maillerinde bile 20 sn arka arkaya tıklama koruması */
      if (isTest && isRedisConfigured()) {
        const coolKey = `kgl:test_cool:${emailType}:${to.toLowerCase()}`;
        const coolRes = await redisPipeline([["GET", coolKey]]);
        if (coolRes?.[0]?.result) {
          return res.status(429).json({
            ok: false,
            error: "⚠️ Lütfen yeni test maili için 20 saniye bekleyin."
          });
        }
        await redisPipeline([["SET", coolKey, "1", "EX", "20"]]);
      }

      const subject =
        emailType === "review"
          ? "Siparişinizi Nasıl Buldunuz? ★ — Kuğulu Takı"
          : "Kuğu Sadakat Sertifikanızı Hazırlayın — Kuğulu Takı";
      const html =
        emailType === "review"
          ? buildReviewEmailHtml({ customerName, orderId, productName })
          : buildCertificateEmailHtml({ customerName, orderId });

      const sent = await sendResendEmail({ to, subject, html });
      if (!sent.ok) return res.status(400).json(sent);

      if (!isTest && orderId) {
        sentSet.add(lockKey);
        if (emailType === "certificate") sentSet.add(orderId);
        await saveSentSet(sentSet);
      }
      return res.status(200).json({
        ok: true,
        lockKey,
        message:
          emailType === "review"
            ? `${to} adresine yıldızlı yorum anketi maili gönderildi!`
            : `${to} adresine sertifika maili gönderildi!`
      });
    }

    /* 2. Shopier Webhook (order.created) — ONLY sends certificate mail if +50 TL Sertifika option is present */
    const order = body.data || body.order || body;
    if (!hasCertificateOption(order)) {
      return res.status(200).json({ ok: true, skipped: true, reason: "Normal sipariş (sertifika opsiyonu yok)." });
    }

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

    const sent = await sendResendEmail({
      to: email,
      subject: "Kuğu Sadakat Sertifikanızı Hazırlayın — Kuğulu Takı",
      html: buildCertificateEmailHtml({ customerName, orderId })
    });
    if (sent.ok) {
      sentSet.add(orderId);
      await saveSentSet(sentSet);
    }
    return res.status(200).json({ ok: sent.ok, orderId, email, error: sent.error });
  }

  return res.status(405).json({ ok: false, error: "Method not allowed" });
}
