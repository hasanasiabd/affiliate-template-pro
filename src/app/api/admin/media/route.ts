import { randomBytes } from "crypto";
import fs from "fs/promises";
import path from "path";
import { canWrite } from "../../../../lib/auth";
import { syncBinaryToGithub } from "../../../../lib/github";
import { rateLimit } from "../../../../lib/rate";
import { fail, ok, requireSession } from "../../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};
const VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};
const MAX_IMAGE = 8 * 1024 * 1024;
const MAX_VIDEO = 50 * 1024 * 1024;

/** Basic magic-byte sniff so a renamed file cannot pass as an image/video. */
function sniffMatches(mime: string, buf: Buffer): boolean {
  const hex = buf.subarray(0, 16).toString("hex");
  const ascii = buf.subarray(0, 16).toString("ascii");
  switch (mime) {
    case "image/jpeg":
      return hex.startsWith("ffd8ff");
    case "image/png":
      return hex.startsWith("89504e47");
    case "image/gif":
      return ascii.startsWith("GIF8");
    case "image/webp":
      return ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP";
    case "image/avif":
      return ascii.slice(4, 12).includes("ftyp") && /avif|avis/.test(ascii.slice(8, 16));
    case "video/mp4":
    case "video/quicktime":
      return ascii.slice(4, 8) === "ftyp";
    case "video/webm":
      return hex.startsWith("1a45dfa3");
    default:
      return false;
  }
}

/**
 * POST /api/admin/media (multipart form, field "file")
 * Owner/developer only (viewer -> 403). Images up to 8 MB, video up to
 * 50 MB. SVG is intentionally not allowed (script injection risk).
 * The file is written to public/uploads/ when the filesystem is writable
 * and also synced to the buyer's own GitHub repo when configured — on
 * Vercel the GitHub copy is the durable one and becomes live after the
 * redeploy that the commit triggers.
 */
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail(401, "Not logged in.");
  if (!canWrite(session.role)) return fail(403, "Viewer accounts cannot upload media.");
  if (!rateLimit(`media:${session.username}`, 30)) {
    return fail(429, "Too many uploads. Wait a minute and try again.");
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail(400, "Expected a multipart form upload.");
  }
  const file = form.get("file");
  if (!(file instanceof File)) return fail(400, 'No file was uploaded (form field "file").');

  const isImage = file.type in IMAGE_TYPES;
  const isVideo = file.type in VIDEO_TYPES;
  if (!isImage && !isVideo) {
    return fail(400, `File type "${file.type || "unknown"}" is not allowed. Upload a JPG, PNG, WebP, GIF or AVIF image, or an MP4/WebM/MOV video.`);
  }
  const max = isImage ? MAX_IMAGE : MAX_VIDEO;
  if (file.size === 0) return fail(400, "The uploaded file is empty.");
  if (file.size > max) {
    return fail(413, `File is too large. ${isImage ? "Images" : "Videos"} are limited to ${max / 1024 / 1024} MB.`);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!sniffMatches(file.type, buffer)) {
    return fail(400, "The file content does not match its declared type.");
  }

  const ext = isImage ? IMAGE_TYPES[file.type] : VIDEO_TYPES[file.type];
  const base =
    path
      .basename(file.name, path.extname(file.name))
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "upload";
  const name = `${base}-${Date.now().toString(36)}-${randomBytes(4).toString("hex")}.${ext}`;

  let local = false;
  try {
    const dir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), buffer);
    local = true;
  } catch {
    local = false;
  }

  const gh = await syncBinaryToGithub(
    `public/uploads/${name}`,
    buffer.toString("base64"),
    `Upload media ${name} from admin`,
  );

  if (!local && !gh.ok) {
    return fail(
      500,
      "Upload could not be stored. The server filesystem is not writable and GitHub sync is not configured or failed." +
        (gh.error ? ` GitHub: ${gh.error}` : ""),
    );
  }
  return ok({
    url: `/uploads/${name}`,
    name,
    local,
    github: gh.ok,
    githubError: gh.error,
    note: gh.ok && !local
      ? "Stored in GitHub; the file becomes live after the redeploy triggered by that commit."
      : undefined,
  });
}
