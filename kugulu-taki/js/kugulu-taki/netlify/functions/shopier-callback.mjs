import crypto from "node:crypto";

export default async (req) => {
  const apiSecret = Netlify.env.get("SHOPIER_API_SECRET");
  const url = new URL(req.url);
  const origin = url.origin;

  if (req.method !== "POST") {
    return Response.redirect(`${origin}/`, 302);
  }

  try {
    const formData = await req.formData();
    const status = String(formData.get("status") || "");
    const platformOrderId = String(formData.get("platform_order_id") || "");
    const randomNr = String(formData.get("random_nr") || "");
    const incomingSignature = String(formData.get("signature") || "");

    if (!apiSecret || !platformOrderId || !randomNr || !incomingSignature) {
      return Response.redirect(`${origin}/?odeme=hata`, 302);
    }

    const expectedSignature = crypto
      .createHmac("sha256", apiSecret)
      .update(`${randomNr}${platformOrderId}`, "utf8")
      .digest("base64");

    const isValid =
      incomingSignature.length === expectedSignature.length &&
      crypto.timingSafeEqual(Buffer.from(incomingSignature), Buffer.from(expectedSignature));

    if (isValid && status === "success") {
      return Response.redirect(
        `${origin}/?odeme=basarili&siparis=${encodeURIComponent(platformOrderId)}`,
        302
      );
    }

    return Response.redirect(`${origin}/?odeme=hata`, 302);
  } catch {
    return Response.redirect(`${origin}/?odeme=hata`, 302);
  }
};

export const config = {
  path: "/api/shopier-callback"
};
