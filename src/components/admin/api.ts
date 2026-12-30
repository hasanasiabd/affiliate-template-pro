"use client";
export type ApiResult = { ok: boolean; status: number; data: Record<string, unknown>; message: string };
export async function api(path: string, init?: RequestInit): Promise<ApiResult> {
  try {
    const res = await fetch(path, { ...init, headers: { ...(init?.body && typeof init.body === "string" ? { "Content-Type": "application/json" } : {}), ...(init?.headers || {}) } });
    const text = await res.text();
    let data: Record<string, unknown> = {};
    try { const p = JSON.parse(text); data = Array.isArray(p) ? { items: p } : (p as Record<string, unknown>); } catch { data = text ? { message: text } : {}; }
    const gh = data.github === true ? " GitHub sync: done." : data.github === false ? ` GitHub sync: not done${data.githubError ? ` (${String(data.githubError)})` : ""}.` : typeof data.githubError === "string" && data.githubError ? ` GitHub sync: ${data.githubError}.` : "";
    const base = typeof data.error === "string" ? data.error : typeof data.message === "string" ? data.message : res.ok ? "Saved." : `Request failed (${res.status}).`;
    return { ok: res.ok && data.ok !== false, status: res.status, data, message: base + gh };
  } catch (e) { return { ok: false, status: 0, data: {}, message: e instanceof Error ? e.message : "Network error." }; }
}
export const saveData = (file: string, data: unknown) => api("/api/admin/data", { method: "POST", body: JSON.stringify({ file, data }) });
export const saveSecret = (name: string, value: string) => api("/api/admin/secret", { method: "POST", body: JSON.stringify({ name, value }) });
export async function uploadMedia(file: File): Promise<ApiResult & { url?: string }> {
  const fd = new FormData(); fd.append("file", file);
  const r = await api("/api/admin/media", { method: "POST", body: fd });
  const url = typeof r.data.url === "string" ? r.data.url : typeof r.data.path === "string" ? r.data.path : undefined;
  return { ...r, url, message: r.ok && url ? `Uploaded: ${url}` : r.message };
}
export const uid = (p: string) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
export const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";
