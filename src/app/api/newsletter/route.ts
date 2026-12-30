import { encryptText, sha256 } from "../../../lib/crypto";
import { clientIp, rateLimit } from "../../../lib/rate";
import { readData, writeData } from "../../../lib/store";
import { EMAIL_RE, fail, ok, readJson } from "../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Subscriber {
  hash: string;
  enc: string;
  createdAt: string;
}

/**
 * POST /api/newsletter { email }
 * The email is stored encrypted; only its SHA-256 hash (of the lowercased
 * address) is kept in plain form, for de-duplication and unsubscribe.
 * Subscribing an already-subscribed address returns the same success
 * response, so the endpoint cannot be used to probe the list.
 */
export async function POST(req: Request) {
  if (!rateLimit(`newsletter:${clientIp(req)}`, 5)) {
    return fail(429, "Too many attempts. Please wait a minute and try again.");
  }
  const body = await readJson(req);
  if (!body) return fail(400, "Invalid request body.");
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return fail(400, "Please enter a valid email address.");
  }

  const hash = sha256(email);
  let file: { subscribers: Subscriber[] } = { subscribers: [] };
  try {
    const existing = await readData<{ subscribers: Subscriber[] }>("newsletter.json");
    if (Array.isArray(existing.subscribers)) file = existing;
  } catch {
    /* start fresh */
  }
  if (file.subscribers.some((s) => s.hash === hash)) return ok();

  let enc: string;
  try {
    enc = encryptText(email);
  } catch {
    return fail(500, "Subscriptions cannot be accepted right now (server encryption is not configured).");
  }
  file.subscribers.push({ hash, enc, createdAt: new Date().toISOString() });

  const result = await writeData("newsletter.json", file, "New newsletter subscriber");
  if (!result.local && !result.github) {
    return fail(500, "Your subscription could not be saved. Please try again later.");
  }
  return ok();
}
