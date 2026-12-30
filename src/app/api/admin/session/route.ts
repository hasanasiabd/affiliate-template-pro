import { secretStatus } from "../../../../lib/secrets";
import { readData } from "../../../../lib/store";
import type { SiteConfig } from "../../../../lib/types";
import { fail, ok, readSecurity, requireSession } from "../../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/admin/session -> { username, role, setupComplete, secretStatus, totpEnabled } or 401. */
export async function GET() {
  const session = await requireSession();
  if (!session) return fail(401, "Not logged in.");

  let setupComplete = false;
  try {
    setupComplete = !!(await readData<SiteConfig>("site.json")).setupComplete;
  } catch {
    setupComplete = false;
  }
  const [status, security] = await Promise.all([
    secretStatus().catch(() => ({} as Record<string, boolean>)),
    readSecurity(),
  ]);

  // Only booleans are exposed — never secret values.
  return ok({
    username: session.username,
    role: session.role,
    setupComplete,
    secretStatus: {
      aiApiKey: !!status.aiApiKey,
      githubToken: !!status.githubToken,
      smtpPassword: !!status.smtpPassword,
    },
    totpEnabled: !!security.totp.enabled,
  });
}
