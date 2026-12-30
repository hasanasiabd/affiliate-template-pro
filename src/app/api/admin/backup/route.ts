import { NextResponse } from "next/server";
import { isOwner } from "../../../../lib/auth";
import { readData, writeData, type DataFile } from "../../../../lib/store";
import type { AdminUser } from "../../../../lib/types";
import { EDITABLE_FILES, fail, isRecord, ok, readJson, requireSession, validateDataFile } from "../../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Backup export/import — owner only.
 * Export includes content/config files and stats, plus user accounts
 * WITHOUT password hashes. It never includes secrets.json, security.json,
 * inbox.json or newsletter.json (encrypted secrets and visitor privacy).
 * Import accepts the exported shape ({ files: { ... } }) and only writes
 * allowlisted, validated files; user entries in a backup are reported as
 * ignored because passwords cannot (and must not) be restored from it.
 */
const EXPORT_FILES = [...EDITABLE_FILES, "stats.json"] as const;

export async function GET() {
  const session = await requireSession();
  if (!session) return fail(401, "Not logged in.");
  if (!isOwner(session.role)) return fail(403, "Only the owner can export a backup.");

  const files: Record<string, unknown> = {};
  for (const file of EXPORT_FILES) {
    try {
      files[file] = await readData(file as DataFile);
    } catch {
      files[file] = null;
    }
  }
  try {
    const users = await readData<{ users: AdminUser[] }>("users.json");
    files["users.json"] = {
      users: (users.users ?? []).map((u) => ({
        id: u.id,
        username: u.username,
        role: u.role,
        createdAt: u.createdAt,
      })),
      note: "Password hashes are never exported; recreate users and set new passwords after a restore.",
    };
  } catch {
    files["users.json"] = { users: [] };
  }

  const payload = {
    app: "affiliate-template-pro",
    version: 2,
    exportedAt: new Date().toISOString(),
    excluded: ["secrets.json", "security.json", "inbox.json", "newsletter.json"],
    files,
  };
  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="affiliate-template-pro-backup-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}

export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail(401, "Not logged in.");
  if (!isOwner(session.role)) return fail(403, "Only the owner can import a backup.");

  const body = await readJson(req);
  if (!body) return fail(400, "Invalid backup file (expected JSON).");
  const files = isRecord(body.files) ? body.files : body;
  if (!isRecord(files)) return fail(400, "Backup must contain a \"files\" object.");
  if (JSON.stringify(files).length > 10_000_000) return fail(413, "Backup file is too large (max 10 MB).");

  const importable = new Set<string>([...EDITABLE_FILES, "stats.json"]);
  const ignored: string[] = [];
  const toWrite: Array<[string, unknown]> = [];

  for (const [file, data] of Object.entries(files)) {
    if (file === "users.json") {
      ignored.push("users.json (passwords are not restored from backups)");
      continue;
    }
    if (!importable.has(file)) {
      return fail(400, `Backup contains a file that cannot be imported: "${file}". Nothing was written.`);
    }
    if (data === null) {
      ignored.push(`${file} (empty in backup)`);
      continue;
    }
    if (file === "stats.json") {
      if (!isRecord(data) || !isRecord(data.views) || !isRecord(data.clicks)) {
        return fail(400, "Invalid stats.json in backup. Nothing was written.");
      }
    } else {
      const err = validateDataFile(file, data);
      if (err) return fail(400, `${err} Nothing was written.`);
    }
    toWrite.push([file, data]);
  }
  if (toWrite.length === 0) return fail(400, "Backup contains no importable files.");

  const results: Record<string, { local: boolean; github: boolean; githubError?: string }> = {};
  let allSaved = true;
  for (const [file, data] of toWrite) {
    const result = await writeData(file as DataFile, data, `Restore ${file} from backup`);
    results[file] = result;
    if (!result.local && !result.github) allSaved = false;
  }

  if (!allSaved) {
    return fail(
      500,
      "Some files could not be saved (filesystem not writable and GitHub sync missing/failed). See results for details.",
      { results, ignored },
    );
  }
  return ok({ imported: toWrite.map(([f]) => f), results, ignored });
}
