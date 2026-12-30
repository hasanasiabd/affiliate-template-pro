"use client";
import { useState } from "react";
import { Download, Upload, RotateCcw, ImageUp } from "lucide-react";
import type { Role } from "@/lib/types";
import { api, uploadMedia } from "./api";
import { StatusLine, useSaver, OwnerNotice, Field } from "./ui";
export default function ToolsPanel({ role }: { role: Role }) {
  const owner = role === "owner"; const readOnly = role === "viewer";
  const backup = useSaver(); const media = useSaver(); const [mediaUrl, setMediaUrl] = useState("");
  async function exportBackup() {
    backup.setStatus({ kind: "saving", text: "Preparing backup…" });
    try {
      const res = await fetch("/api/admin/backup");
      if (!res.ok) { const t = await res.text(); throw new Error(t.slice(0, 200) || `Backup failed (${res.status}).`); }
      const blob = await res.blob();
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
      a.download = `affiliate-template-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(a.href);
      backup.setStatus({ kind: "ok", text: "Backup downloaded. Secrets are excluded — keep your keys somewhere safe separately." });
    } catch (e) { backup.setStatus({ kind: "error", text: e instanceof Error ? e.message : "Backup failed." }); }
  }
  async function importBackup(file: File) {
    let parsed: unknown; try { parsed = JSON.parse(await file.text()); }
    catch { backup.setStatus({ kind: "error", text: "That file is not valid JSON." }); return; }
    if (!confirm("Import this backup? It will overwrite the current site data (products, posts, settings…). This cannot be undone — export a backup first if unsure.")) return;
    await backup.run(() => api("/api/admin/backup", { method: "POST", body: JSON.stringify(parsed) }), "Backup imported.");
  }
  return <div className="space-y-4">
    {owner ? <section className="card p-5"><h2 className="font-semibold text-lg mb-1">Backup &amp; restore (owner only)</h2>
      <p className="muted text-sm mb-4">Export all site data as one JSON file. Secrets (API keys, tokens) are never included.</p>
      <div className="flex flex-wrap gap-2 items-center">
        <button type="button" className="btn" disabled={backup.status.kind === "saving"} onClick={exportBackup}><Download size={16} /> Export backup</button>
        <label className="btn-ghost cursor-pointer"><Upload size={16} /> Import backup
          <input type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) importBackup(f); e.target.value = ""; }} /></label>
      </div><div className="mt-3"><StatusLine status={backup.status} /></div>
      <hr className="my-5" style={{ borderColor: "var(--line)" }} />
      <h3 className="font-semibold mb-1">Reset demo content</h3>
      <p className="muted text-sm mb-3">Restores the demo products, posts and FAQs. Your settings, secrets and users are kept, but edits to demo content are lost.</p>
      <button type="button" className="btn-ghost text-red-600" disabled={backup.status.kind === "saving"} onClick={async () => {
        if (!confirm("Reset demo products, posts and FAQs to the original demo content?")) return;
        if (!confirm("Are you sure? Current products/posts/FAQs will be replaced.")) return;
        await backup.run(() => api("/api/admin/reset-demo", { method: "POST", body: "{}" }), "Demo content restored.");
      }}><RotateCcw size={16} /> Reset demo content</button>
    </section> : <OwnerNotice what="Backup, restore and demo reset" />}

    <section className="card p-5"><h2 className="font-semibold text-lg mb-1">Media upload test</h2>
      <p className="muted text-sm mb-4">Upload an image or video to check media storage works. You get a URL you can paste into a product. Use your own or licensed images — not Amazon product images.</p>
      <fieldset disabled={readOnly}>
        <Field label="Choose a file"><input type="file" accept="image/*,video/*" className="input" onChange={async (e) => {
          const f = e.target.files?.[0]; if (!f) return;
          const r = await media.run(() => uploadMedia(f)); if (r.ok && r.url) setMediaUrl(r.url);
        }} /></Field>
      </fieldset>
      <div className="mt-3"><StatusLine status={media.status} /></div>
      {mediaUrl && <div className="mt-3 space-y-2"><p className="text-sm break-all">URL: <code className="font-mono">{mediaUrl}</code></p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={mediaUrl} alt="Uploaded media preview" className="max-h-56 rounded-[10px] border" style={{ borderColor: "var(--line)" }} /></div>}
      {readOnly && <p className="muted text-sm mt-2 flex items-center gap-2"><ImageUp size={15} /> Viewers cannot upload.</p>}
    </section>
  </div>;
}
