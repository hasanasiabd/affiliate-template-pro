import { randomBytes } from "crypto";
import QRCode from "qrcode";
import { isOwner } from "../../../../lib/auth";
import { sha256 } from "../../../../lib/crypto";
import { getSecret, setSecret } from "../../../../lib/secrets";
import { readData } from "../../../../lib/store";
import { generateTotpSecret, otpauthUrl, verifyTotp } from "../../../../lib/totp";
import type { SiteConfig } from "../../../../lib/types";
import { fail, ok, readJson, readSecurity, requireSession, writeSecurity } from "../../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function makeRecoveryCodes(count = 8): string[] {
  return Array.from({ length: count }, () => {
    const hex = randomBytes(6).toString("hex").toUpperCase(); // 12 hex chars
    return `${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
  });
}

const hashRecovery = (code: string) => sha256(code.toUpperCase().replace(/[\s-]/g, ""));

/**
 * POST /api/admin/totp { action: "begin" | "enable" | "disable", code? }
 * Owner only. The TOTP secret is stored encrypted (lib/secrets);
 * recovery codes are returned once at enable time and stored only as
 * SHA-256 hashes in security.json.
 */
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail(401, "Not logged in.");
  if (!isOwner(session.role)) return fail(403, "Only the owner can manage two-factor authentication.");

  const body = await readJson(req);
  if (!body) return fail(400, "Invalid request body.");
  const action = typeof body.action === "string" ? body.action : "";
  const code = typeof body.code === "string" ? body.code.trim().slice(0, 64) : "";
  const security = await readSecurity();

  try {
    if (action === "begin") {
      if (security.totp.enabled) {
        return fail(409, "Two-factor authentication is already enabled. Disable it first to set it up again.");
      }
      const secret = generateTotpSecret();
      await setSecret("totpPending", secret);
      let issuer = "Affiliate Template Pro";
      try {
        const site = await readData<SiteConfig>("site.json");
        if (site.siteName) issuer = site.siteName;
      } catch {
        /* keep default issuer */
      }
      const otpauth = otpauthUrl(secret, session.username, issuer);
      const qrDataUrl = await QRCode.toDataURL(otpauth);
      return ok({ secret, otpauth, qrDataUrl });
    }

    if (action === "enable") {
      if (security.totp.enabled) return fail(409, "Two-factor authentication is already enabled.");
      if (!code) return fail(400, "Enter the 6-digit code from your authenticator app.");
      const pending = await getSecret("totpPending");
      if (!pending) return fail(400, "No setup in progress. Start again with action \"begin\".");
      if (!verifyTotp(pending, code)) {
        return fail(401, "That code is not correct. Check your authenticator app and try again.");
      }
      const recoveryCodes = makeRecoveryCodes(8);
      await setSecret("totpSecret", pending);
      const saved = await writeSecurity({
        totp: { enabled: true, enabledAt: new Date().toISOString() },
        recoveryHashes: recoveryCodes.map(hashRecovery),
      });
      if (!saved.local && !saved.github) {
        // Roll back so login is not left expecting a second factor that
        // was never recorded as enabled.
        await setSecret("totpSecret", "").catch(() => undefined);
        return fail(500, "Could not save security settings. Configure GitHub sync or run on a writable server.");
      }
      await setSecret("totpPending", "").catch(() => undefined);
      return ok({ totpEnabled: true, recoveryCodes });
    }

    if (action === "disable") {
      if (!security.totp.enabled) return fail(400, "Two-factor authentication is not enabled.");
      if (!code) return fail(400, "Enter a current authenticator code or a recovery code to disable 2FA.");
      const secret = await getSecret("totpSecret");
      const totpOk = !!secret && /^\d{6}$/.test(code.replace(/\s/g, "")) && verifyTotp(secret, code);
      const recoveryOk = security.recoveryHashes.includes(hashRecovery(code));
      if (!totpOk && !recoveryOk) return fail(401, "That code is not correct.");
      const saved = await writeSecurity({ totp: { enabled: false }, recoveryHashes: [] });
      if (!saved.local && !saved.github) {
        return fail(500, "Could not save security settings. Configure GitHub sync or run on a writable server.");
      }
      await setSecret("totpSecret", "").catch(() => undefined);
      await setSecret("totpPending", "").catch(() => undefined);
      return ok({ totpEnabled: false });
    }

    return fail(400, 'Action must be "begin", "enable" or "disable".');
  } catch (e) {
    return fail(
      500,
      e instanceof Error
        ? e.message
        : "Could not update two-factor settings. Check MASTER_ENCRYPTION_KEY and storage configuration.",
    );
  }
}
