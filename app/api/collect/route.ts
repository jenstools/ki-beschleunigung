import sitemap from "@/app/sitemap";
import {
  KEEP_SECONDS, analyticsEnabled, countsKey, dayKey, deviceOf, hashKey, isBot, redis, visitorHash,
} from "@/lib/analytics";

const OWN_HOST = "timeline.snipki.de";

/**
 * The endpoint is public and every new path or referrer becomes a new field in
 * storage, so it only counts what a real visit can send: a page that exists,
 * posted by this site, a limited number of times per address.
 */
const PAGES = new Set([
  ...sitemap().map((s) => new URL(s.url).pathname),
  "/mcp-docs/privacy",
  "/stats",
]);
const MAX_BODY_CHARS = 2048;
const MAX_VIEWS_PER_HOUR = 300;

function fromOwnPage(req: Request) {
  try {
    return new URL(req.headers.get("origin") ?? "").host === req.headers.get("host");
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!analyticsEnabled) return new Response(null, { status: 204 });
  const ua = req.headers.get("user-agent") ?? "";
  if (isBot(ua)) return new Response(null, { status: 204 });
  if (!fromOwnPage(req)) return new Response(null, { status: 403 });
  if (Number(req.headers.get("content-length")) > MAX_BODY_CHARS) {
    return new Response(null, { status: 413 });
  }

  let body: { p?: unknown; r?: unknown } | null;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY_CHARS) return new Response(null, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  const path = typeof body?.p === "string" ? body.p : "";
  if (!PAGES.has(path)) return new Response(null, { status: 400 });

  let ref = "";
  if (typeof body?.r === "string" && body.r) {
    try {
      ref = new URL(body.r).hostname.replace(/^www\./, "");
    } catch {}
    if (ref === OWN_HOST || !/^[a-z0-9.-]{1,80}$/.test(ref)) ref = "";
  }

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();

  // Keyed on the address alone: a user agent is free to change.
  const limitKey = `a:r:${await visitorHash(ip, "", new Date().toISOString().slice(0, 13))}`;
  const [seen] = await redis([
    ["INCR", limitKey],
    ["EXPIRE", limitKey, 3600],
  ]).catch(() => []);
  if (Number(seen) > MAX_VIEWS_PER_HOUR) return new Response(null, { status: 429 });

  const day = dayKey();
  const country = (req.headers.get("x-vercel-ip-country") ?? "??").slice(0, 2);
  const c = countsKey(day);
  const hash = await visitorHash(ip, ua, day);

  await redis([
    ["HINCRBY", c, "views", 1],
    ["HINCRBY", c, `path:${path}`, 1],
    ["HINCRBY", c, `ref:${ref || "direkt"}`, 1],
    ["HINCRBY", c, `country:${country}`, 1],
    ["HINCRBY", c, `dev:${deviceOf(ua)}`, 1],
    ["EXPIRE", c, KEEP_SECONDS],
    ["PFADD", hashKey(day), hash],
    ["EXPIRE", hashKey(day), KEEP_SECONDS],
  ]).catch(() => {});
  return new Response(null, { status: 204 });
}
