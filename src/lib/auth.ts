
import { createHmac } from "crypto";
import { cookies } from "next/headers";
import { readData } from "./store";
import { safeEqual, verifyPassword } from "./crypto";
import type { AdminUser, Role } from "./types";
export const SESSION_COOKIE = "atp_admin_session";
export interface Session { username: string; role: Role; exp: number }
function sessionSecret(): string {
  const s = process.env.ADMIN_SESSION_SECRET || "";
  if (s.length < 32) throw new Error("ADMIN_SESSION_SECRET is not configured (min 32 characters).");
  return s;
}
export function createSessionToken(username: string, role: Role): string {
  const payload = Buffer.from(JSON.stringify({ username, role, exp: Date.now() + 1000*60*60*12 })).toString("base64url");
  const sig = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
  return payload + "." + sig;
}
export function parseSessionToken(token: string | undefined): Session | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  try {
    const expected = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
    if (!safeEqual(sig, expected)) return null;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Session;
    if (!data.username || data.exp < Date.now()) return null;
    return data;
  } catch { return null; }
}
export async function getSession(): Promise<Session | null> {
  const jar = await cookies();
  return parseSessionToken(jar.get(SESSION_COOKIE)?.value);
}
export async function verifyLogin(username: string, password: string): Promise<{username:string;role:Role}|null> {
  const envOwnerUser = process.env.ADMIN_USERNAME || "";
  const ownerPass = process.env.ADMIN_PASSWORD || "";
  let ownerUser = envOwnerUser;
  try {
    const sec0 = await readData<{ ownerUsername?: string }>("security.json");
    if (typeof sec0.ownerUsername === "string" && sec0.ownerUsername) ownerUser = sec0.ownerUsername;
  } catch { /* fall back to .env username */ }
  if (ownerUser && safeEqual(username, ownerUser)) {
    /* Once the owner changes the password in Security & users, the stored
       hash wins and the .env password no longer works. Until then the
       first password comes from ADMIN_PASSWORD in .env. */
    let storedHash = "";
    try {
      const sec = await readData<{ ownerPasswordHash?: string }>("security.json");
      if (typeof sec.ownerPasswordHash === "string") storedHash = sec.ownerPasswordHash;
    } catch { /* fall back to .env */ }
    if (storedHash) {
      if (verifyPassword(password, storedHash)) return { username: ownerUser, role: "owner" };
    } else if (ownerPass.length >= 8 && safeEqual(password, ownerPass)) {
      return { username: ownerUser, role: "owner" };
    }
  }
  try {
    const f = await readData<{users: AdminUser[]}>("users.json");
    const user = f.users.find((u) => u.username === username);
    if (user && verifyPassword(password, user.passwordHash)) return { username: user.username, role: user.role };
  } catch { /* fall through */ }
  return null;
}
export function canWrite(role: Role): boolean { return role === "owner" || role === "developer"; }
export function isOwner(role: Role): boolean { return role === "owner"; }
