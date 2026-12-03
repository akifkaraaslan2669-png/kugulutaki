import crypto from "node:crypto";

const COOKIE_NAME = "kgl_admin_session";

export function getIstanbulDateKey(date = new Date()) {
  const tr = new Date(date.getTime() + 3 * 60 * 60 * 1000);
  return tr.toISOString().slice(0, 10);
}

export function listDateKeys(fromStr, toStr) {
  const keys = [];
  const start = new Date(`${fromStr}T00:00:00Z`);
  const end = new Date(`${toStr}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
    return [getIstanbulDateKey()];
  }
  const cur = new Date(start);
  let guard = 0;
  while (cur <= end && guard < 95) {
    keys.push(cur.toISOString().slice(0, 10));
    cur.setUTCDate(cur.getUTCDate() + 1);
    guard++;
  }
  return keys;
}

function getRedisCredentials() {
  const url =
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    process.env.STORAGE_REST_API_URL ||
    "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    process.env.STORAGE_REST_API_TOKEN ||
    "";
  return { url, token };
}

export function isRedisConfigured() {
  const { url, token } = getRedisCredentials();
  return Boolean(url && token);
}

export async function redisPipeline(commands) {
  const { url, token } = getRedisCredentials();
  if (!url || !token) return null;

  const res = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(commands)
  });

  if (!res.ok) {
    throw new Error(`Redis error: ${res.status}`);
  }
  return res.json();
}

function getSessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "";
}

export function createSessionToken() {
  const secret = getSessionSecret();
  const exp = Date.now() + 24 * 60 * 60 * 1000; // 24 saat
  const payload = `admin:${exp}`;
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  return `${Buffer.from(payload).toString("base64url")}.${sig}`;
}

export function verifySessionCookie(req) {
  const secret = getSessionSecret();
  if (!secret || !process.env.ADMIN_PASSWORD) return false;

  const cookieHeader = req.headers.cookie || "";
  const cookies = Object.fromEntries(
    cookieHeader
      .split(";")
      .map((c) => c.trim().split("="))
      .filter((p) => p.length >= 2)
      .map(([k, ...rest]) => [k, rest.join("=")])
  );

  const token = cookies[COOKIE_NAME];
  if (!token || !token.includes(".")) return false;

  const [b64, sig] = token.split(".");
  let payload;
  try {
    payload = Buffer.from(b64, "base64url").toString("utf8");
  } catch {
    return false;
  }

  const expected = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  if (sig.length !== expected.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;

  const [, expStr] = payload.split(":");
  const exp = Number(expStr);
  return Number.isFinite(exp) && exp > Date.now();
}

export function buildSessionCookieHeader(token, clear = false) {
  if (clear) {
    return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Secure; Max-Age=0`;
  }
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Strict; Secure; Max-Age=86400`;
}

export function safeComparePassword(input, expected) {
  const a = Buffer.from(String(input || ""), "utf8");
  const b = Buffer.from(String(expected || ""), "utf8");
  if (a.length !== b.length || b.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}
