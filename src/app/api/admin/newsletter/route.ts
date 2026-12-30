import { canWrite } from "../../../../lib/auth";
import { decryptText } from "../../../../lib/crypto";
import { readData, writeData } from "../../../../lib/store";
import { fail, ok, readJson, requireSession } from "../../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export interface Subscriber {
  hash: string;
  enc: string;
  createdAt: string;
}
type NewsletterFile = { subscribers: Subscriber[] };

async function readSubscribers(): Promise<NewsletterFile> {
  try {
    const f = await readData<NewsletterFile>("newsletter.json");
    return { subscribers: Array.isArray(f.subscribers) ? f.subscribers : [] };
  } catch {
    return { subscribers: [] };
  }
}

/**
 * GET /api/admin/newsletter — owner/developer only (viewer -> 403).
 * Subscriber emails are stored encrypted and decrypted here for the admin
 * (view/export). They are never stored or committed in plain text.
 */
export async function GET() {
  const session = await requireSession();
  if (!session) return fail(401, "Not logged in.");
  if (!canWrite(session.role)) return fail(403, "Viewer accounts cannot see subscribers.");

  const { subscribers } = await readSubscribers();
  const list = subscribers
    .slice()
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map((s) => {
      try {
        return { hash: s.hash, email: decryptText(s.enc), createdAt: s.createdAt };
      } catch {
        return {
          hash: s.hash,
          email: "",
          createdAt: s.createdAt,
          error: "Could not decrypt (MASTER_ENCRYPTION_KEY may have changed).",
        };
      }
    });
  return ok({ subscribers: list, total: list.length });
}

async function removeSubscriber(req: Request) {
  const session = await requireSession();
  if (!session) return fail(401, "Not logged in.");
  if (!canWrite(session.role)) return fail(403, "Viewer accounts cannot change subscribers.");

  const body = await readJson(req);
  const hash = body && typeof body.hash === "string" ? body.hash : "";
  if (!hash) return fail(400, "Subscriber hash is required.");

  const file = await readSubscribers();
  const before = file.subscribers.length;
  file.subscribers = file.subscribers.filter((s) => s.hash !== hash);
  if (file.subscribers.length === before) return fail(404, "Subscriber not found.");

  const result = await writeData("newsletter.json", file, "Remove newsletter subscriber");
  if (!result.local && !result.github) {
    return fail(500, "Could not save. Configure GitHub sync or run on a writable server.");
  }
  return ok({ removed: hash, total: file.subscribers.length });
}

/** DELETE /api/admin/newsletter { hash } */
export async function DELETE(req: Request) {
  return removeSubscriber(req);
}

/** POST /api/admin/newsletter { hash, action: "delete" } (same as DELETE). */
export async function POST(req: Request) {
  return removeSubscriber(req);
}
