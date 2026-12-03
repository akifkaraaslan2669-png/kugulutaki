import {
  buildSessionCookieHeader,
  createSessionToken,
  safeComparePassword,
  verifySessionCookie
} from "./_lib/store.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "GET") {
    const configured = Boolean(process.env.ADMIN_PASSWORD);
    const authenticated = configured && verifySessionCookie(req);
    return res.status(200).json({ configured, authenticated });
  }

  if (req.method === "POST") {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};

    if (body.action === "logout") {
      res.setHeader("Set-Cookie", buildSessionCookieHeader("", true));
      return res.status(200).json({ ok: true });
    }

    if (!process.env.ADMIN_PASSWORD) {
      return res.status(503).json({
        error: "ADMIN_PASSWORD çevre değişkeni henüz Vercel üzerinde tanımlanmamış."
      });
    }

    if (!safeComparePassword(body.password, process.env.ADMIN_PASSWORD)) {
      return res.status(401).json({ error: "Yönetici şifresi hatalı." });
    }

    const token = createSessionToken();
    res.setHeader("Set-Cookie", buildSessionCookieHeader(token, false));
    return res.status(200).json({ ok: true, authenticated: true });
  }

  return res.status(405).json({ error: "Method Not Allowed" });
}
