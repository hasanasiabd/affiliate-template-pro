import { canWrite, isOwner } from "../../../../lib/auth";
import { readData, writeData, type DataFile } from "../../../../lib/store";
import type { SiteConfig } from "../../../../lib/types";
import { EDITABLE_FILES, fail, isRecord, ok, readJson, requireSession, validateDataFile } from "../../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/admin/data { file, data }
 * Owner/developer only (viewer -> 403). Only allowlisted content files can
 * be written here — never secrets.json, users.json, security.json,
 * stats.json, inbox.json or newsletter.json (those have dedicated routes).
 * Custom CSS/JS in site.json is owner-only: a developer save that tries to
 * change it is rejected, so arbitrary code cannot be injected by a
 * lower-privilege account.
 */
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail(401, "Not logged in.");
  if (!canWrite(session.role)) return fail(403, "Viewer accounts are read-only.");

  const body = await readJson(req);
  if (!body) return fail(400, "Invalid request body.");
  const file = typeof body.file === "string" ? body.file : "";
  const data = body.data;

  if (!(EDITABLE_FILES as readonly string[]).includes(file)) {
    return fail(400, `File "${file}" cannot be edited through this endpoint.`);
  }
  const validationError = validateDataFile(file, data);
  if (validationError) return fail(400, validationError);

  if (file === "site.json" && !isOwner(session.role) && isRecord(data)) {
    let current: Partial<SiteConfig> = {};
    try {
      current = await readData<SiteConfig>("site.json");
    } catch {
      current = {};
    }
    const nextCss = typeof data.customCss === "string" ? data.customCss : "";
    const nextJs = typeof data.customJs === "string" ? data.customJs : "";
    if (nextCss !== (current.customCss ?? "") || nextJs !== (current.customJs ?? "")) {
      return fail(403, "Custom CSS/JS can only be changed by the owner.");
    }
  }

  const result = await writeData(file as DataFile, data, `Update ${file} from admin`);
  if (!result.local && !result.github) {
    return fail(
      500,
      "Could not save. The server filesystem is not writable and GitHub sync is not configured or failed." +
        (result.githubError ? ` GitHub: ${result.githubError}` : ""),
      { file, local: result.local, github: result.github, githubError: result.githubError },
    );
  }
  return ok({ file, local: result.local, github: result.github, githubError: result.githubError });
}
