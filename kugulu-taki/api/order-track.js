export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const orderNo = String(req.body?.orderNo || "").trim().replace(/^#/, "");
  const verify = String(req.body?.verify || "").trim().toLowerCase();

  if (!orderNo || orderNo.length < 4) {
    return res.status(400).json({ ok: false, error: "Lütfen geçerli bir sipariş numarası girin." });
  }
  if (!verify || verify.length < 3) {
    return res.status(400).json({ ok: false, error: "Güvenlik doğrulaması için e-posta veya soyadınızı girin." });
  }

  const pat = process.env.SHOPIER_PAT;
  if (!pat) {
    return res.status(503).json({
      ok: false,
      error: "Otomatik sipariş sorgulama şu an bakımda. WhatsApp veya Instagram üzerinden sipariş numaranızı iletebilirsiniz."
    });
  }

  try {
    const resp = await fetch(`https://api.shopier.com/v1/orders/${encodeURIComponent(orderNo)}`, {
      headers: {
        Authorization: `Bearer ${pat}`,
        Accept: "application/json"
      }
    });

    if (!resp.ok) {
      return res.status(404).json({
        ok: false,
        error: "Bu sipariş numarasına ait kayıt bulunamadı. Numaranızı kontrol edip tekrar deneyin."
      });
    }

    const raw = await resp.json();
    const order = raw?.data || raw;

    const email = String(order?.shippingInfo?.email || order?.billingInfo?.email || order?.buyer?.email || "").toLowerCase();
    const lastName = String(order?.shippingInfo?.lastName || order?.billingInfo?.lastName || order?.buyer?.lastName || "").toLowerCase();
    const firstName = String(order?.shippingInfo?.firstName || order?.billingInfo?.firstName || order?.buyer?.firstName || "").toLowerCase();
    const phone = String(order?.shippingInfo?.phone || order?.billingInfo?.phone || order?.buyer?.phone || "").replace(/\D/g, "");
    const verifyDigits = verify.replace(/\D/g, "");

    const matched =
      (email && (email === verify || email.includes(verify))) ||
      (lastName && lastName.includes(verify)) ||
      (firstName && firstName.includes(verify)) ||
      (verifyDigits.length >= 4 && phone && phone.endsWith(verifyDigits.slice(-4)));

    if (!matched) {
      return res.status(403).json({
        ok: false,
        error: "Doğrulama bilgisi bu siparişle eşleşmedi. Siparişte kullandığınız soyad, e-posta veya telefon son 4 hanesini girin."
      });
    }

    const statusMap = {
      paid: "Sipariş Onaylandı (Hazırlanıyor)",
      processing: "Hazırlanıyor",
      shipped: "Kargoya Verildi",
      delivered: "Teslim Edildi",
      completed: "Tamamlandı",
      canceled: "İptal Edildi",
      cancelled: "İptal Edildi",
      refunded: "İade Edildi"
    };

    const rawStatus = String(order?.fulfillmentStatus || order?.status || order?.paymentStatus || "processing").toLowerCase();
    const trackingNumber =
      order?.shippingInfo?.trackingNumber ||
      order?.trackingNumber ||
      order?.cargoTrackingNumber ||
      null;
    const carrier =
      order?.shippingInfo?.carrier ||
      order?.cargoCompany ||
      order?.carrier ||
      null;

    return res.status(200).json({
      ok: true,
      order: {
        id: String(order?.id || orderNo),
        date: order?.dateCreated || order?.createdAt || null,
        statusLabel: statusMap[rawStatus] || "Sipariş Alındı / İşlemde",
        carrier,
        trackingNumber,
        itemsCount: Array.isArray(order?.lineItems) ? order.lineItems.length : 1
      }
    });
  } catch {
    return res.status(502).json({
      ok: false,
      error: "Shopier servisine şu an ulaşılamadı. Lütfen biraz sonra tekrar deneyin."
    });
  }
}
