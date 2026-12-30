
import { readData } from "./store";
import type { GithubConfig } from "./types";
import { getSecret } from "./secrets";
export async function githubTarget(): Promise<{owner:string;repo:string;branch:string;token:string}|null> {
  try {
    const cfg = await readData<GithubConfig>("github.json");
    const token = await getSecret("githubToken");
    if (!cfg.owner || !cfg.repo || !token) return null;
    return { owner: cfg.owner.trim(), repo: cfg.repo.trim(), branch: (cfg.branch || "main").trim(), token };
  } catch { return null; }
}
export async function syncToGithub(filePath: string, content: string, message: string): Promise<{ok:boolean;error?:string;skipped?:boolean}> {
  const t = await githubTarget();
  if (!t) return { ok: false, skipped: true };
  const api = `https://api.github.com/repos/${encodeURIComponent(t.owner)}/${encodeURIComponent(t.repo)}/contents/${filePath.split("/").map(encodeURIComponent).join("/")}`;
  const headers = { Authorization: `Bearer ${t.token}`, Accept: "application/vnd.github+json", "Content-Type": "application/json" };
  try {
    const getRes = await fetch(`${api}?ref=${encodeURIComponent(t.branch)}`, { headers, cache: "no-store" });
    let sha: string | undefined;
    if (getRes.ok) sha = (await getRes.json()).sha;
    else if (getRes.status !== 404) return { ok: false, error: `GitHub read failed (${getRes.status})` };
    const putRes = await fetch(api, { method: "PUT", headers, body: JSON.stringify({ message, content: Buffer.from(content, "utf8").toString("base64"), sha, branch: t.branch }) });
    if (!putRes.ok) return { ok: false, error: `GitHub write failed (${putRes.status})` };
    return { ok: true };
  } catch (e) { return { ok: false, error: e instanceof Error ? e.message : "GitHub sync failed" }; }
}
export async function syncBinaryToGithub(filePath: string, base64: string, message: string): Promise<{ok:boolean;error?:string;skipped?:boolean}> {
  const t = await githubTarget();
  if (!t) return { ok: false, skipped: true };
  const api = `https://api.github.com/repos/${encodeURIComponent(t.owner)}/${encodeURIComponent(t.repo)}/contents/${filePath.split("/").map(encodeURIComponent).join("/")}`;
  const headers = { Authorization: `Bearer ${t.token}`, Accept: "application/vnd.github+json", "Content-Type": "application/json" };
  try {
    const getRes = await fetch(`${api}?ref=${encodeURIComponent(t.branch)}`, { headers, cache: "no-store" });
    let sha: string | undefined;
    if (getRes.ok) sha = (await getRes.json()).sha;
    const putRes = await fetch(api, { method: "PUT", headers, body: JSON.stringify({ message, content: base64, sha, branch: t.branch }) });
    return putRes.ok ? { ok: true } : { ok: false, error: `GitHub upload failed (${putRes.status})` };
  } catch (e) { return { ok: false, error: e instanceof Error ? e.message : "Upload failed" }; }
}
