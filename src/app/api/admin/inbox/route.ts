import { canWrite } from "../../../../lib/auth";
import { decryptText } from "../../../../lib/crypto";
import { readData, writeData } from "../../../../lib/store";
import { fail, ok, readJson, requireSession } from "../../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export interface InboxMessage {
  id: string;
  createdAt: string;
  read: boolean;
  enc: string;
}
type InboxFile = { messages: InboxMessage[] };

async function readInbox(): Promise<InboxFile> {
  try {
    const f = await readData<InboxFile>("inbox.json");
    return { messages: Array.isArray(f.messages) ? f.messages : [] };
  } catch {
    return { messages: [] };
  }
}

/**
 * GET /api/admin/inbox — owner/developer only (viewer -> 403).
 * Contact messages are stored encrypted; they are decrypted here for the
 * admin. A message that cannot be decrypted (e.g. master key changed) is
 * reported as such instead of breaking the whole inbox.
 */
export async function GET() {
  const session = await requireSession();
  if (!session) return fail(401, "Not logged in.");
  if (!canWrite(session.role)) return fail(403, "Viewer accounts cannot read the inbox.");

  const { messages } = await readInbox();
  const decrypted = messages
    .slice()
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map((m) => {
      try {
        const parsed = JSON.parse(decryptText(m.enc)) as {
          name?: string;
          email?: string;
          message?: string;
        };
        return {
          id: m.id,
          createdAt: m.createdAt,
          read: !!m.read,
          name: parsed.name ?? "",
          email: parsed.email ?? "",
          message: parsed.message ?? "",
        };
      } catch {
        return {
          id: m.id,
          createdAt: m.createdAt,
          read: !!m.read,
          name: "",
          email: "",
          message: "",
          error: "Could not decrypt this message (MASTER_ENCRYPTION_KEY may have changed).",
        };
      }
    });
  return ok({ messages: decrypted, unread: decrypted.filter((m) => !m.read).length });
}

/** POST /api/admin/inbox { id, action: "delete" | "read" | "unread" } */
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail(401, "Not logged in.");
  if (!canWrite(session.role)) return fail(403, "Viewer accounts cannot change the inbox.");

  const body = await readJson(req);
  if (!body) return fail(400, "Invalid request body.");
  const id = typeof body.id === "string" ? body.id : "";
  const action = typeof body.action === "string" ? body.action : "";
  if (!id) return fail(400, "Message id is required.");
  if (action !== "delete" && action !== "read" && action !== "unread") {
    return fail(400, 'Action must be "delete", "read" or "unread".');
  }

  const file = await readInbox();
  const target = file.messages.find((m) => m.id === id);
  if (!target) return fail(404, "Message not found.");
  if (action === "delete") file.messages = file.messages.filter((m) => m.id !== id);
  else target.read = action === "read";

  const result = await writeData("inbox.json", file, "Update inbox from admin");
  if (!result.local && !result.github) {
    return fail(500, "Could not save. Configure GitHub sync or run on a writable server.");
  }
  return ok({ id, action });
}
