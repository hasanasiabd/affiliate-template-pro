import { isOwner } from "../../../../lib/auth";
import { demoCategories, demoFaqs, demoPosts, demoProducts } from "../../../../lib/demo-data";
import { writeData } from "../../../../lib/store";
import { fail, ok, requireSession } from "../../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/admin/reset-demo — owner only.
 * Restores the bundled demo products, posts, FAQs and categories.
 * Site settings, promotions, users, secrets, inbox and newsletter
 * subscribers are left untouched. Demo products use "#demo-link" and
 * demo prices — they are placeholders, not real affiliate offers.
 */
export async function POST() {
  const session = await requireSession();
  if (!session) return fail(401, "Not logged in.");
  if (!isOwner(session.role)) return fail(403, "Only the owner can reset demo content.");

  const writes = [
    ["products.json", { products: demoProducts }],
    ["posts.json", { posts: demoPosts }],
    ["faqs.json", { faqs: demoFaqs }],
    ["categories.json", { categories: demoCategories }],
  ] as const;

  const results: Record<string, { local: boolean; github: boolean; githubError?: string }> = {};
  let allSaved = true;
  for (const [file, data] of writes) {
    const result = await writeData(file, data, "Reset demo content from admin");
    results[file] = result;
    if (!result.local && !result.github) allSaved = false;
  }
  if (!allSaved) {
    return fail(
      500,
      "Demo content could not be fully saved (filesystem not writable and GitHub sync missing/failed). See results for details.",
      { results },
    );
  }
  return ok({ reset: writes.map(([f]) => f), results });
}
