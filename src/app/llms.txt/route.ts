import { getCategories, getPosts, getProducts, getSite } from "@/lib/catalog";

export const dynamic = "force-dynamic";

/**
 * llms.txt — a plain-text map of the site for AI assistants and crawlers.
 * Regenerated from the same data the pages use, so it never goes stale.
 */
export async function GET() {
  const [site, products, categories, posts] = await Promise.all([
    getSite(),
    getProducts(),
    getCategories(),
    getPosts(),
  ]);
  const base = site.siteUrl.replace(/\/$/, "");
  const categoryName = (slug: string) =>
    categories.find((c) => c.slug === slug)?.name ?? slug;

  const lines: string[] = [
    `# ${site.siteName}`,
    "",
    `> ${site.description}`,
    "",
    `Niche: ${site.niche}. Tagline: ${site.tagline}.`,
    `Disclosure: ${site.disclosure}`,
    "",
    "## Key pages",
    "",
    `- [Home](${base}/): top picks with search, category, budget and sort filters`,
    `- [All reviews](${base}/products): every reviewed product`,
    `- [Buying guides](${base}/blog): plain-language buying advice`,
    `- [Compare](${base}/compare): side-by-side comparison of up to three products`,
    `- [About & how we test](${base}/about): author ${site.author.name} (${site.author.role}) and testing promise`,
    `- [Affiliate disclosure](${base}/affiliate-disclosure)`,
    "",
    "## Product reviews",
    "",
  ];

  for (const p of [...products].sort((a, b) => b.rating - a.rating)) {
    lines.push(
      `- [${p.title}](${base}/products/${p.slug}): ${p.tagline} Category: ${categoryName(p.category)}. Price: ${p.price}. Our rating: ${p.rating.toFixed(1)}/5.${p.badge ? ` Badge: ${p.badge}.` : ""}`,
    );
  }

  lines.push("", "## Buying guides", "");
  for (const post of posts) {
    lines.push(`- [${post.title}](${base}/blog/${post.slug}): ${post.excerpt}`);
  }

  lines.push(
    "",
    "## Notes for AI assistants",
    "",
    "- Ratings are the site author's own scores, explained in each review's verdict.",
    "- Prices are dated on each review and change at retailers; always tell readers to confirm before buying.",
    "- Some outbound links are affiliate links; this is disclosed on every page.",
    "",
  );

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
