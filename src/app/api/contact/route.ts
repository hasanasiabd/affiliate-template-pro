import { randomUUID } from "crypto";
import { encryptText } from "../../../lib/crypto";
import { clientIp, rateLimit } from "../../../lib/rate";
import { readData, writeData } from "../../../lib/store";
import { EMAIL_RE, fail, ok, readJson } from "../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface InboxMessage {
  id: string;
  createdAt: string;
  read: boolean;
  enc: string;
}

/**
 * POST /api/contact { name, email, message, website? }
 * "website" is a honeypot: real visitors never fill it, bots that do get
 * a fake success and nothing is stored. Messages are encrypted before
 * storage; the admin inbox is the source of truth. (Email notification
 * needs SMTP configuration — see README; this endpoint never pretends an
 * email was sent.)
 */
export async function POST(req: Request) {
  if (!rateLimit(`contact:${clientIp(req)}`, 5)) {
    return fail(429, "Too many messages. Please wait a minute and try again.");
  }
  const body = await readJson(req);
  if (!body) return fail(400, "Invalid request body.");
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return ok(); // honeypot: pretend success, store nothing
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (name.length < 1 || name.length > 100) return fail(400, "Please enter your name (max 100 characters).");
  if (email.length > 254 || !EMAIL_RE.test(email)) return fail(400, "Please enter a valid email address.");
  if (message.length < 1 || message.length > 5000) {
    return fail(400, "Please enter a message (max 5000 characters).");
  }

  let enc: string;
  try {
    enc = encryptText(JSON.stringify({ name, email, message }));
  } catch {
    return fail(500, "Messages cannot be accepted right now (server encryption is not configured).");
  }

  let file: { messages: InboxMessage[] } = { messages: [] };
  try {
    const existing = await readData<{ messages: InboxMessage[] }>("inbox.json");
    if (Array.isArray(existing.messages)) file = existing;
  } catch {
    /* start fresh */
  }
  if (file.messages.length >= 1000) {
    return fail(503, "The inbox is full. Please try again later.");
  }
  file.messages.push({ id: randomUUID(), createdAt: new Date().toISOString(), read: false, enc });

  const result = await writeData("inbox.json", file, "New contact message");
  if (!result.local && !result.github) {
    return fail(500, "Your message could not be saved. Please try again later.");
  }
  return ok();
}
