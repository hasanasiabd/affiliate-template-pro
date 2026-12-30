"use client";
import { useState, type ReactNode } from "react";
import { CheckCircle2, AlertCircle, Loader2, Eye, Lock } from "lucide-react";
import { saveSecret, type ApiResult } from "./api";

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return <div className="flex flex-wrap items-start justify-between gap-3 mb-5"><div><h1 className="font-display text-2xl sm:text-3xl font-semibold">{title}</h1>{sub && <p className="muted text-sm mt-1 max-w-2xl">{sub}</p>}</div>{children}</div>;
}
export function ViewerNotice() { return <div className="card p-3 mb-4 flex gap-2 text-sm" role="note"><Eye size={18} className="shrink-0 brand" /><span><strong>Read-only.</strong> Your viewer role can look at everything here but cannot change it.</span></div>; }
export function OwnerNotice({ what }: { what: string }) { return <div className="card p-3 mb-4 flex gap-2 text-sm" role="note"><Lock size={18} className="shrink-0 brand" /><span>{what} is owner-only, so it is hidden for your role.</span></div>; }

export type Status = { kind: "idle" | "saving" | "ok" | "error"; text?: string };
export function StatusLine({ status }: { status: Status }) {
  if (status.kind === "idle") return null;
  const Icon = status.kind === "saving" ? Loader2 : status.kind === "ok" ? CheckCircle2 : AlertCircle;
  return <p className={`flex items-center gap-2 text-sm ${status.kind === "error" ? "text-red-600" : "brand"}`} role={status.kind === "error" ? "alert" : "status"}>
    <Icon size={16} className={status.kind === "saving" ? "animate-spin shrink-0" : "shrink-0"} />{status.text || (status.kind === "saving" ? "Saving…" : status.kind === "ok" ? "Saved." : "Something went wrong.")}</p>;
}
export function useSaver() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  async function run<T extends ApiResult>(fn: () => Promise<T>, okText?: string): Promise<T> {
    setStatus({ kind: "saving" }); const r = await fn();
    setStatus(r.ok ? { kind: "ok", text: okText && !/github/i.test(r.message) ? okText : r.message } : { kind: "error", text: r.message });
    return r;
  }
  return { status, setStatus, run };
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="block"><span className="label">{label}</span>{children}{hint && <span className="muted text-xs block mt-1">{hint}</span>}</label>;
}
export function Text({ value, onChange, ...rest }: { value: string; onChange: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return <input className="input" value={value ?? ""} onChange={(e) => onChange(e.target.value)} {...rest} />;
}
export function Area({ value, onChange, rows = 4, ...rest }: { value: string; onChange: (v: string) => void; rows?: number } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange">) {
  return <textarea className="input" rows={rows} value={value ?? ""} onChange={(e) => onChange(e.target.value)} {...rest} />;
}
export function Lines({ label, value, onChange, hint }: { label: string; value: string[]; onChange: (v: string[]) => void; hint?: string }) {
  return <Field label={label} hint={hint || "One item per line."}><Area rows={Math.max(3, value.length + 1)} value={value.join("\n")} onChange={(v) => onChange(v.split("\n"))} /></Field>;
}
export const cleanLines = (v: string[]) => v.map((s) => s.trim()).filter(Boolean);
export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <label className="flex items-center gap-2 text-sm font-medium py-2"><input type="checkbox" className="w-4 h-4 accent-[var(--brand)]" checked={checked} onChange={(e) => onChange(e.target.checked)} />{label}</label>;
}

/** Owner-only secret: value is never shown; only a "saved" indicator. */
export function SecretField({ name, label, saved, hint }: { name: string; label: string; saved: boolean; hint?: string }) {
  const [value, setValue] = useState(""); const [isSaved, setIsSaved] = useState(saved);
  const { status, run } = useSaver();
  return <div className="card p-4 space-y-3">
    <Field label={label} hint={hint || "Stored encrypted. The saved value is never displayed — type a new one to replace it."}>
      <input className="input" type="password" autoComplete="new-password" value={value} onChange={(e) => setValue(e.target.value)}
        placeholder={isSaved ? "••••••••  (a value is saved)" : "Not saved yet"} />
    </Field>
    <div className="flex flex-wrap items-center gap-2">
      <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${isSaved ? "brand" : "muted"}`} style={{ borderColor: "var(--line)" }}>{isSaved ? "Saved" : "Not saved"}</span>
      <button type="button" className="btn" disabled={!value || status.kind === "saving"} onClick={async () => { const r = await run(() => saveSecret(name, value), "Secret saved."); if (r.ok) { setIsSaved(true); setValue(""); } }}>Save secret</button>
      {isSaved && <button type="button" className="btn-ghost" disabled={status.kind === "saving"} onClick={async () => { if (!confirm(`Remove the saved ${label}?`)) return; const r = await run(() => saveSecret(name, ""), "Secret removed."); if (r.ok) { setIsSaved(false); setValue(""); } }}>Remove</button>}
    </div><StatusLine status={status} />
  </div>;
}
