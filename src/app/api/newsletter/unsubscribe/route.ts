import { sha256 } from "../../../../lib/crypto";
import { clientIp, rateLimit } from "../../../../lib/rate";
import { readData, writeData } from "../../../../lib/store";
import { EMAIL_RE, fail, ok, readJson } from "../../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/newsletter/unsubscribe { email }
 * Removes the subscriber matching the SHA-256 hash of the lowercased
 * address. Always reports success for a well-formed address, whether or
 * not it was subscribed, so the list cannot be probed.
 */
export async function POST(req: Request) {
  if (!rateLimit(`unsubscribe:${clientIp(req)}`, 5)) {
    return fail(429, "Too many attempts. Please wait a minute and try again.");
  }
  const body = await readJson(req);
  if (!body) return fail(400, "Invalid request body.");
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return fail(400, "Please enter a valid email address.");
  }

  const hash = sha256(email);
  let file: { subscribers: Array<{ hash: string; enc: string; createdAt: string }> } = {
    subscribers: [],
  };
  try {
    const existing = await readData<typeof file>("newsletter.json");
    if (Array.isArray(existing.subscribers)) file = existing;
  } catch {
    return ok();
  }
  const before = file.subscribers.length;
  file.subscribers = file.subscribers.filter((s) => s.hash !== hash);
  if (file.subscribers.length !== before) {
    const result = await writeData("newsletter.json", file, "Newsletter unsubscribe");
    if (!result.local && !result.github) {
      return fail(500, "Could not process the unsubscribe right now. Please try again later.");
    }
  }
  return ok();
}
