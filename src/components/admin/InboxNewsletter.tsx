"use client";
import { useEffect, useState } from "react";
import { Download, Trash2, CheckCheck, RefreshCw } from "lucide-react";
import { api } from "./api";
import { StatusLine, useSaver } from "./ui";

type Msg = { id: string; name?: string; email?: string; message?: string; createdAt?: string; read?: boolean };
export function InboxPanel() {
  const [msgs, setMsgs] = useState<Msg[] | null>(null); const { status, run } = useSaver();
  async function load() { const r = await api("/api/admin/inbox");
    if (r.ok) setMsgs((r.data.messages as Msg[]) || (r.data.items as Msg[]) || []); else { setMsgs([]); run(async () => r); } }
  useEffect(() => { void (async () => { await load(); })(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  async function act(id: string, action: "delete" | "read") {
    const r = await run(() => api("/api/admin/inbox", { method: "POST", body: JSON.stringify({ id, action }) }), action === "delete" ? "Message deleted." : "Marked as read.");
    if (r.ok) setMsgs((m) => action === "delete" ? (m || []).filter((x) => x.id !== id) : (m || []).map((x) => x.id === id ? { ...x, read: true } : x));
  }
  return <div className="card p-5">
    <div className="flex items-center justify-between mb-3"><p className="muted text-sm">{msgs === null ? "Loading…" : `${msgs.length} message(s), ${msgs.filter((m) => !m.read).length} unread. Messages are stored encrypted and decrypted here for you.`}</p>
      <button type="button" className="btn-ghost text-sm" onClick={load}><RefreshCw size={15} /> Refresh</button></div>
    <StatusLine status={status} />
    {msgs && msgs.length === 0 && <p className="muted text-sm mt-2">No contact messages yet.</p>}
    <ul className="divide-y" style={{ borderColor: "var(--line)" }}>{(msgs || []).map((m) => <li key={m.id} className="py-4">
      <p className="text-sm"><strong>{m.name || "Visitor"}</strong>{m.email && <> · <a className="brand" href={`mailto:${m.email}`}>{m.email}</a></>}
        {m.createdAt && <span className="muted"> · {m.createdAt}</span>}{!m.read && <span className="brand font-semibold"> · unread</span>}</p>
      <p className="text-sm mt-1 whitespace-pre-wrap">{m.message}</p>
      <div className="flex gap-2 mt-2">
        {!m.read && <button type="button" className="btn-ghost !py-1 text-sm" onClick={() => act(m.id, "read")}><CheckCheck size={15} /> Mark read</button>}
        <button type="button" className="btn-ghost !py-1 text-sm text-red-600" onClick={() => { if (confirm("Delete this message?")) act(m.id, "delete"); }}><Trash2 size={15} /> Delete</button>
      </div></li>)}</ul>
  </div>;
}

type Sub = { email: string; hash?: string; createdAt?: string };
export function NewsletterPanel() {
  const [subs, setSubs] = useState<Sub[] | null>(null); const { status, run } = useSaver();
  async function load() { const r = await api("/api/admin/newsletter");
    if (r.ok) { const raw = (r.data.subscribers as unknown[]) || (r.data.items as unknown[]) || [];
      setSubs(raw.map((x) => typeof x === "string" ? { email: x } : x as Sub)); }
    else { setSubs([]); run(async () => r); } }
  useEffect(() => { void (async () => { await load(); })(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  function exportCsv() {
    const csv = "email,subscribed_at\n" + (subs || []).map((s) => `"${s.email.replace(/"/g, '""')}","${s.createdAt || ""}"`).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "newsletter-subscribers.csv"; a.click(); URL.revokeObjectURL(a.href);
  }
  return <div className="card p-5">
    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
      <p className="muted text-sm">{subs === null ? "Loading…" : `${subs.length} subscriber(s). Emails are stored encrypted and decrypted here for you.`}</p>
      <div className="flex gap-2">
        <button type="button" className="btn-ghost text-sm" onClick={load}><RefreshCw size={15} /> Refresh</button>
        <button type="button" className="btn text-sm" disabled={!subs?.length} onClick={exportCsv}><Download size={15} /> Export CSV</button>
      </div></div>
    <StatusLine status={status} />
    {subs && subs.length === 0 && <p className="muted text-sm mt-2">No subscribers yet.</p>}
    <ul className="divide-y" style={{ borderColor: "var(--line)" }}>{(subs || []).map((s) => <li key={s.hash || s.email} className="py-2.5 flex items-center gap-3 text-sm">
      <span className="truncate">{s.email}</span>{s.createdAt && <span className="muted text-xs">{s.createdAt}</span>}
      <button type="button" className="btn-ghost !py-1 text-sm text-red-600 ml-auto" disabled={!s.hash}
        title={s.hash ? "" : "Server did not return an id/hash for this subscriber"}
        onClick={async () => { if (!confirm(`Unsubscribe and delete ${s.email}?`)) return;
          const r = await run(() => api("/api/admin/newsletter", { method: "DELETE", body: JSON.stringify({ hash: s.hash }) }), "Subscriber removed.");
          if (r.ok) setSubs((x) => (x || []).filter((y) => y !== s)); }}><Trash2 size={15} /> Delete / unsubscribe</button></li>)}</ul>
  </div>;
}
