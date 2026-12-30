import { hashPassword, safeEqual, verifyPassword } from "../../../../lib/crypto";
import { fail, ok, readJson, readSecurity, requireSession, writeSecurity } from "../../_lib";

/**
 * POST /api/admin/password — owner only.
 * Body: { currentPassword, newPassword }
 * First password comes from ADMIN_PASSWORD (.env). After the first change
 * here, only the stored scrypt hash in security.json is accepted.
 */
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail(401, "Not signed in.");
  if (session.role !== "owner") return fail(403, "Only the owner can change the admin password.");
  const body = await readJson(req);
  if (!body) return fail(400, "Invalid request.");
  const current = typeof body.currentPassword === "string" ? body.currentPassword : "";
  const next = typeof body.newPassword === "string" ? body.newPassword : "";
  if (next.length < 10) return fail(400, "New password needs at least 10 characters.");
  if (next === current) return fail(400, "New password must be different from the current one.");

  const security = await readSecurity();
  const envPass = process.env.ADMIN_PASSWORD || "";
  const currentOk = security.ownerPasswordHash
    ? verifyPassword(current, security.ownerPasswordHash)
    : envPass.length >= 8 && safeEqual(current, envPass);
  if (!currentOk) return fail(401, "Current password is wrong.");

  security.ownerPasswordHash = hashPassword(next);
  security.ownerPasswordChangedAt = new Date().toISOString();
  const saved = await writeSecurity(security);
  return ok({ changed: true, github: saved.github, githubError: saved.githubError });
}
