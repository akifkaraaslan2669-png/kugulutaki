import { isRedisConfigured, redisPipeline, verifySessionCookie } from "./_lib/store.js";

const REVIEWS_KEY = "kgl:reviews:v1";

export async function loadReviews() {
  if (!isRedisConfigured()) return [];
  try {
    const res = await redisPipeline([["GET", REVIEWS_KEY]]);
    const raw = res?.[0]?.result;
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveReviews(list) {
  if (!isRedisConfigured()) return false;
  await redisPipeline([["SET", REVIEWS_KEY, JSON.stringify(list)]]);
  return true;
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    const isAdmin = req.query.all === "1" && verifySessionCookie(req);
    const all = await loadReviews();
    const list = isAdmin ? all : all.filter((r) => r.approved === true);
    res.setHeader("Cache-Control", isAdmin ? "no-store" : "s-maxage=30, stale-while-revalidate=60");
    return res.status(200).json({ ok: true, reviews: list });
  }

  if (req.method === "POST") {
    const body = req.body || {};

    // Admin moderation actions
    if (body.action === "approve" || body.action === "hide" || body.action === "delete") {
      if (!verifySessionCookie(req)) {
        return res.status(401).json({ ok: false, error: "Yetkisiz erişim." });
      }
      const id = String(body.id || "");
      let list = await loadReviews();
      if (body.action === "delete") {
        list = list.filter((r) => r.id !== id);
      } else {
        list = list.map((r) => (r.id === id ? { ...r, approved: body.action === "approve" } : r));
      }
      await saveReviews(list);
      return res.status(200).json({ ok: true, reviews: list });
    }

    // Public customer review submission (starts unapproved until admin reviews)
    const name = String(body.name || "").trim().slice(0, 60);
    const productSlug = String(body.productSlug || "").trim().slice(0, 80);
    const productName = String(body.productName || "Kuğulu Kolye").trim().slice(0, 90);
    const rating = Math.max(1, Math.min(5, Math.round(Number(body.rating) || 5)));
    const comment = String(body.comment || "").trim().slice(0, 400);
    const rawPhoto = typeof body.photo === "string" ? body.photo.trim() : "";
    const photo =
      rawPhoto.startsWith("data:image/") && rawPhoto.length <= 220000 ? rawPhoto : "";

    if (name.length < 2 || comment.length < 8) {
      return res.status(400).json({ ok: false, error: "Lütfen adınızı ve en az 8 karakterlik yorumunuzu yazın." });
    }

    const list = await loadReviews();
    const item = {
      id: `rev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      productSlug,
      productName,
      rating,
      comment,
      photo,
      date: new Date().toISOString().slice(0, 10),
      approved: false
    };
    list.unshift(item);
    await saveReviews(list.slice(0, 300));
    return res.status(201).json({
      ok: true,
      message: "Yorumunuz alındı! İncelendikten sonra sitede yayınlanacaktır."
    });
  }

  return res.status(405).json({ ok: false, error: "Method not allowed" });
}
