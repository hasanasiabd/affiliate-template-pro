import { NextResponse } from "next/server";
import { SESSION_COOKIE, createSessionToken, verifyLogin } from "../../../../lib/auth";
import { sha256 } from "../../../../lib/crypto";
import { clientIp, rateLimit } from "../../../../lib/rate";
import { getSecret } from "../../../../lib/secrets";
import { readData } from "../../../../lib/store";
import { verifyTotp } from "../../../../lib/totp";
import type { SiteConfig } from "../../../../lib/types";
import { fail, readJson, readSecurity, writeSecurity } from "../../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/admin/login { username, password, code? }
 * - Rate limited: 5 attempts/minute per IP and per username.
 * - If owner TOTP 2FA is enabled, a valid authenticator code or a
 *   single-use recovery code is also required. Missing code ->
 *   { ok:false, needs2fa:true } (no cookie). Wrong code -> 401 + needs2fa.
 * - No default credentials exist: without ADMIN_USERNAME/ADMIN_PASSWORD
 *   (or a user created by the owner) and ADMIN_SESSION_SECRET set in the
 *   environment, login simply cannot succeed.
 */
export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body) return fail(400, "Invalid request body.");
  const username = typeof body.username === "string" ? body.username.trim().slice(0, 100) : "";
  const password = typeof body.password === "string" ? body.password.slice(0, 500) : "";
  const code = typeof body.code === "string" ? body.code.trim().slice(0, 64) : "";
  if (!username || !password) return fail(400, "Username and password are required.");

  const ip = clientIp(req);
  if (!rateLimit(`login:ip:${ip}`, 5) || !rateLimit(`login:user:${username.toLowerCase()}`, 5)) {
    return fail(429, "Too many login attempts. Wait a minute and try again.");
  }

  const user = await verifyLogin(username, password);
  if (!user) return fail(401, "Invalid username or password.");

  // Two-factor authentication (applies to the owner account setup; the
  // secret is stored encrypted, recovery codes only as SHA-256 hashes).
  const security = await readSecurity();
  if (security.totp.enabled) {
    const secret = await getSecret("totpSecret");
    if (!secret) {
      // Fail closed: 2FA is on but its secret cannot be read (for example
      // MASTER_ENCRYPTION_KEY changed). Never silently skip the second factor.
      return fail(
        500,
        "Two-factor authentication is enabled but its secret cannot be read. " +
          "Check MASTER_ENCRYPTION_KEY matches the key used when 2FA was set up.",
      );
    }
    if (!code) {
      return NextResponse.json({ ok: false, needs2fa: true });
    }
    const totpOk = /^\d{6}$/.test(code.replace(/\s/g, "")) && verifyTotp(secret, code);
    if (!totpOk) {
      // Recovery code: compare SHA-256 hashes, consume on success.
      const normalized = code.toUpperCase().replace(/[\s-]/g, "");
      const hash = sha256(normalized);
      const idx = security.recoveryHashes.indexOf(hash);
      if (idx === -1) {
        return fail(401, "Invalid authentication code.", { needs2fa: true });
      }
      security.recoveryHashes.splice(idx, 1);
      const saved = await writeSecurity(security);
      if (!saved.local && !saved.github) {
        return fail(
          500,
          "Recovery code was valid but could not be marked as used, so login was refused. " +
            "Configure GitHub sync or run on a writable server, then try again.",
          { needs2fa: true },
        );
      }
    }
  }

  let token: string;
  try {
    token = createSessionToken(user.username, user.role);
  } catch {
    return fail(
      500,
      "Server is not configured: set ADMIN_SESSION_SECRET (at least 32 random characters) " +
        "in your environment variables, then redeploy/restart. There are no default credentials.",
    );
  }

  let setupComplete = false;
  try {
    setupComplete = !!(await readData<SiteConfig>("site.json")).setupComplete;
  } catch {
    setupComplete = false;
  }

  const res = NextResponse.json({
    ok: true,
    username: user.username,
    role: user.role,
    setupComplete,
  });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return res;
}

/** DELETE /api/admin/login — log out (clears the session cookie). */
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return res;
}
