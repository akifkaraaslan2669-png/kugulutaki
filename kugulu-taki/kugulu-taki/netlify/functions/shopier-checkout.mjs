import crypto from "node:crypto";

// Sunucu tarafı güvenli ürün ve fiyat listesi (tarayıcıdan fiyat değiştirilemez)
const CATALOG = {
  "gumus-pembe-markiz": { name: "Gümüş Pembe Markiz Kuğu Kolye", price: 449 },
  "gumus-kristal-beyaz": { name: "Gümüş Kristal Beyaz Kuğu Kolye", price: 449 },
  "gumus-pembe-damla": { name: "Gümüş Pembe Damla Taşlı Kuğu Kolye", price: 449 },
  "gold-lila-markiz": { name: "Gold Lila Markiz Kuğu Kolye", price: 449 }
};

function cleanText(val, maxLen = 120) {
  return String(val || "")
    .replace(/[\r\n]+/g, " ")
    .replace(/[<>"]/g, "")
    .trim()
    .slice(0, maxLen);
}

export default async (req) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Sadece POST istekleri kabul edilir." }, { status: 405 });
  }

  const apiKey = Netlify.env.get("SHOPIER_API_KEY");
  const apiSecret = Netlify.env.get("SHOPIER_API_SECRET");
  const websiteIndex = Netlify.env.get("SHOPIER_WEBSITE_INDEX") || "1";

  if (!apiKey || !apiSecret) {
    return Response.json(
      {
        error: "Shopier API anahtarları henüz tanımlanmadı.",
        code: "SHOPIER_NOT_CONFIGURED"
      },
      { status: 503 }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Geçersiz istek formatı." }, { status: 400 });
  }

  const product = CATALOG[body.productId];
  if (!product) {
    return Response.json({ error: "Seçilen ürün bulunamadı." }, { status: 400 });
  }

  const qty = Math.max(1, Math.min(10, Number.parseInt(body.qty, 10) || 1));
  const totalOrderValue = (product.price * qty).toFixed(2);

  const buyerName = cleanText(body.buyer?.name, 50);
  const buyerSurname = cleanText(body.buyer?.surname, 50);
  const buyerEmail = cleanText(body.buyer?.email, 80);
  const buyerPhone = cleanText(body.buyer?.phone, 20);
  const buyerAddress = cleanText(body.buyer?.address, 180);
  const buyerCity = cleanText(body.buyer?.city, 50);
  const buyerPostcode = cleanText(body.buyer?.postcode || "34000", 12);
  const giftNote = cleanText(body.giftNote, 160);

  if (!buyerName || !buyerSurname || !buyerEmail || !buyerPhone || !buyerAddress || !buyerCity) {
    return Response.json(
      { error: "Lütfen tüm teslimat ve iletişim bilgilerini eksiksiz doldurun." },
      { status: 400 }
    );
  }

  const randomNr = String(Math.floor(100000 + Math.random() * 900000));
  const platformOrderId = `KGL-${Date.now()}-${randomNr.slice(0, 3)}`;
  const currency = "0"; // 0 = TRY (TL)

  // Hediye notu doğrudan Shopier sipariş ürün başlığına işlenir — kopyala-yapıştır gerekmez
  const productLabel = giftNote
    ? `${product.name} (x${qty}) | HEDİYE NOTU: ${giftNote}`
    : `${product.name} (x${qty}) | Standart Not Kartı`;

  // Shopier api_pay4.php HMAC-SHA256 Base64 İmza
  const dataToSign = `${randomNr}${platformOrderId}${totalOrderValue}${currency}`;
  const signature = crypto
    .createHmac("sha256", apiSecret)
    .update(dataToSign, "utf8")
    .digest("base64");

  const fields = {
    API_key: apiKey,
    website_index: String(websiteIndex),
    platform_order_id: platformOrderId,
    product_name: productLabel,
    product_type: "0", // 0 = Fiziksel ürün (kargo)
    buyer_name: buyerName,
    buyer_surname: buyerSurname,
    buyer_email: buyerEmail,
    buyer_account_age: "0",
    buyer_id_nr: platformOrderId,
    buyer_phone: buyerPhone,
    billing_address: buyerAddress,
    billing_city: buyerCity,
    billing_country: "Turkey",
    billing_postcode: buyerPostcode,
    shipping_address: buyerAddress,
    shipping_city: buyerCity,
    shipping_country: "Turkey",
    shipping_postcode: buyerPostcode,
    total_order_value: totalOrderValue,
    currency,
    platform: "0",
    is_in_frame: "0",
    current_language: "0",
    modul_version: "1.0.4",
    random_nr: randomNr,
    signature
  };

  return Response.json({
    action: "https://www.shopier.com/ShowProduct/api_pay4.php",
    orderId: platformOrderId,
    fields
  });
};

export const config = {
  path: "/api/shopier-checkout"
};
