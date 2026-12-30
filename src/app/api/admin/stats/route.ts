import { isOwner } from "../../../../lib/auth";
import { getProducts } from "../../../../lib/catalog";
import { readData } from "../../../../lib/store";
import type { Stats } from "../../../../lib/types";
import { fail, ok, requireSession } from "../../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/admin/stats — any logged-in role.
 * Basic no-database stats: product views and affiliate-button clicks
 * recorded by POST /api/track. There is no sales/money data in this
 * version (that lives in the affiliate network dashboard, and in the
 * future database version); the explanatory note is owner-only.
 */
export async function GET() {
  const session = await requireSession();
  if (!session) return fail(401, "Not logged in.");

  let stats: Stats = { views: {}, clicks: {}, totalViews: 0, totalClicks: 0, updatedAt: "" };
  try {
    stats = await readData<Stats>("stats.json");
  } catch {
    /* return zeroes */
  }
  const titles = new Map<string, string>();
  try {
    for (const p of await getProducts()) titles.set(p.slug, p.title);
  } catch {
    /* titles are optional decoration */
  }

  const slugs = new Set([...Object.keys(stats.views ?? {}), ...Object.keys(stats.clicks ?? {})]);
  const topProducts = [...slugs]
    .map((slug) => ({
      slug,
      title: titles.get(slug) ?? slug,
      views: stats.views?.[slug] ?? 0,
      clicks: stats.clicks?.[slug] ?? 0,
    }))
    .sort((a, b) => b.views + b.clicks - (a.views + a.clicks))
    .slice(0, 10);

  return ok({
    stats,
    topProducts,
    ...(isOwner(session.role)
      ? {
          ownerOnly: {
            note:
              "Sales and commission amounts are not tracked in this no-database version. " +
              "Check your affiliate network dashboard for earnings; use GA4/Clarity (Tracking settings) " +
              "for visitor and traffic-source reports.",
          },
        }
      : {}),
  });
}
