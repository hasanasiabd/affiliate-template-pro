import { randomUUID } from "crypto";
import { isOwner } from "../../../../lib/auth";
import { hashPassword } from "../../../../lib/crypto";
import { readData, writeData } from "../../../../lib/store";
import type { AdminUser, Role } from "../../../../lib/types";
import { fail, ok, readJson, requireSession } from "../../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type UsersFile = { users: AdminUser[] };

async function readUsers(): Promise<UsersFile> {
  try {
    const f = await readData<UsersFile>("users.json");
    return { users: Array.isArray(f.users) ? f.users : [] };
  } catch {
    return { users: [] };
  }
}

function publicUser(u: AdminUser) {
  return { id: u.id, username: u.username, role: u.role, createdAt: u.createdAt };
}

/** GET /api/admin/users — owner only, password hashes are never returned. */
export async function GET() {
  const session = await requireSession();
  if (!session) return fail(401, "Not logged in.");
  if (!isOwner(session.role)) return fail(403, "Only the owner can manage users.");
  const { users } = await readUsers();
  return ok({ users: users.map(publicUser) });
}

/**
 * POST /api/admin/users { action: "create", username, password, role }
 * POST /api/admin/users { action: "delete", username }
 * Owner only. The environment owner account (ADMIN_USERNAME) is separate
 * and cannot be created or deleted here.
 */
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail(401, "Not logged in.");
  if (!isOwner(session.role)) return fail(403, "Only the owner can manage users.");

  const body = await readJson(req);
  if (!body) return fail(400, "Invalid request body.");
  const action = typeof body.action === "string" ? body.action : "";
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const file = await readUsers();

  if (action === "create") {
    const password = typeof body.password === "string" ? body.password : "";
    const role = typeof body.role === "string" ? body.role : "";
    if (!/^[A-Za-z0-9_.-]{3,40}$/.test(username)) {
      return fail(400, "Username must be 3-40 characters: letters, numbers, dot, dash or underscore.");
    }
    if (password.length < 10 || password.length > 200) {
      return fail(400, "Password must be at least 10 characters.");
    }
    if (role !== "owner" && role !== "developer" && role !== "viewer") {
      return fail(400, "Role must be owner, developer or viewer.");
    }
    if (username.toLowerCase() === (process.env.ADMIN_USERNAME || "").toLowerCase()) {
      return fail(400, "That username is the environment owner account and already exists.");
    }
    if (file.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      return fail(400, "That username already exists.");
    }
    const user: AdminUser = {
      id: randomUUID(),
      username,
      role: role as Role,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    file.users.push(user);
    const result = await writeData("users.json", file, "Add admin user");
    if (!result.local && !result.github) {
      return fail(500, "Could not save the user. Configure GitHub sync or run on a writable server.");
    }
    return ok({ user: publicUser(user), users: file.users.map(publicUser) });
  }

  if (action === "delete") {
    if (!username) return fail(400, "Username is required.");
    if (username.toLowerCase() === session.username.toLowerCase()) {
      return fail(400, "You cannot delete your own account.");
    }
    const before = file.users.length;
    file.users = file.users.filter((u) => u.username.toLowerCase() !== username.toLowerCase());
    if (file.users.length === before) return fail(404, "User not found.");
    const result = await writeData("users.json", file, "Remove admin user");
    if (!result.local && !result.github) {
      return fail(500, "Could not save. Configure GitHub sync or run on a writable server.");
    }
    return ok({ users: file.users.map(publicUser) });
  }

  return fail(400, 'Action must be "create" or "delete".');
}
