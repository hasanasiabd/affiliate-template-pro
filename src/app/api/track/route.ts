import fs from "fs/promises";
import path from "path";
import { getProducts } from "../../../lib/catalog";
import { clientIp, rateLimit } from "../../../lib/rate";
import type { Stats } from "../../../lib/types";
import { SLUG_RE, fail, ok, readJson } from "../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/track { type: "view" | "click", slug }
 * Counts product views and affiliate-button clicks in data/stats.json.
 * Written locally only — deliberately NOT synced to GitHub on every hit
 * (that would create a commit per visitor). On read-only/serverless
 * hosting the write simply fails silently and GA4/Clarity remain the
 * reliable source; on a writable server the counts persist. Concurrent
 * hits can overwrite each other, so treat counts as approximate.
 */
export async function POST(req: Request) {
  if (!rateLimit(`track:${clientIp(req)}`, 120)) {
    return fail(429, "Too many events.");
  }
  const body = await readJson(req);
  if (!body) return fail(400, "Invalid request body.");
  const type = body.type === "view" || body.type === "views" ? "views" : body.type === "click" || body.type === "clicks" ? "clicks" : null;
  const slug = typeof body.slug === "string" ? body.slug : "";
  if (!type) return fail(400, 'Type must be "view" or "click".');
  if (!SLUG_RE.test(slug)) return fail(400, "Invalid product slug.");

  try {
    const products = await getProducts();
    if (!products.some((p) => p.slug === slug)) return fail(404, "Unknown product.");
  } catch {
    return fail(500, "Catalog unavailable.");
  }

  try {
    const file = path.join(process.cwd(), "data", "stats.json");
    let stats: Stats = { views: {}, clicks: {}, totalViews: 0, totalClicks: 0, updatedAt: "" };
    try {
      stats = JSON.parse(await fs.readFile(file, "utf8")) as Stats;
    } catch {
      /* start from zeroes */
    }
    stats.views = stats.views ?? {};
    stats.clicks = stats.clicks ?? {};
    stats[type][slug] = (stats[type][slug] ?? 0) + 1;
    if (type === "views") stats.totalViews = (stats.totalViews ?? 0) + 1;
    else stats.totalClicks = (stats.totalClicks ?? 0) + 1;
    stats.updatedAt = new Date().toISOString();
    await fs.writeFile(file, JSON.stringify(stats, null, 2) + "\n", "utf8");
  } catch {
    // Silent by design: tracking must never break the visitor experience.
  }
  return ok();
}
