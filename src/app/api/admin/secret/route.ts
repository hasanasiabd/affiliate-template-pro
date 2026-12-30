import { isOwner } from "../../../../lib/auth";
import { secretStatus, setSecret } from "../../../../lib/secrets";
import { fail, ok, readJson, requireSession } from "../../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED = ["aiApiKey", "githubToken", "smtpPassword"] as const;

/**
 * POST /api/admin/secret { name, value } — owner only.
 * Values are encrypted with MASTER_ENCRYPTION_KEY before storage
 * (see lib/secrets); an empty value clears the secret. Secret values are
 * never returned by any endpoint.
 */
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail(401, "Not logged in.");
  if (!isOwner(session.role)) return fail(403, "Only the owner can change secrets.");

  const body = await readJson(req);
  if (!body) return fail(400, "Invalid request body.");
  const name = typeof body.name === "string" ? body.name : "";
  const value = typeof body.value === "string" ? body.value : null;
  if (!(ALLOWED as readonly string[]).includes(name)) {
    return fail(400, `Secret "${name}" is not allowed. Allowed: ${ALLOWED.join(", ")}.`);
  }
  if (value === null || value.length > 10000) {
    return fail(400, "Value must be a string of at most 10000 characters (empty clears it).");
  }

  try {
    await setSecret(name, value.trim());
  } catch (e) {
    return fail(
      500,
      e instanceof Error
        ? e.message
        : "Could not save the secret. Check MASTER_ENCRYPTION_KEY and GitHub sync / writable storage.",
    );
  }
  const status = await secretStatus().catch(() => ({} as Record<string, boolean>));
  return ok({
    name,
    secretStatus: {
      aiApiKey: !!status.aiApiKey,
      githubToken: !!status.githubToken,
      smtpPassword: !!status.smtpPassword,
    },
  });
}
