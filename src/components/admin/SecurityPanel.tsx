"use client";
import { useEffect, useState } from "react";
import { Copy, Trash2, UserPlus } from "lucide-react";
import type { Role } from "@/lib/types";
import { api } from "./api";
import { Field, Text, StatusLine, useSaver } from "./ui";
type User = { id?: string; username: string; role: Role; createdAt?: string };
export default function SecurityPanel() {
  const totp = useSaver(); const usersSave = useSaver(); const pwSave = useSaver();
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" }); const [newUsername, setNewUsername] = useState(""); const unSave = useSaver();
  const [qr, setQr] = useState(""); const [secret, setSecret] = useState(""); const [code, setCode] = useState("");
  const [recovery, setRecovery] = useState<string[]>([]); const [users, setUsers] = useState<User[]>([]); const [usersErr, setUsersErr] = useState("");
  const [nu, setNu] = useState({ username: "", password: "", role: "viewer" as Role });
  async function loadUsers() {
    const r = await api("/api/admin/users");
    if (r.ok) { setUsers((r.data.users as User[]) || (r.data.items as User[]) || []); setUsersErr(""); }
    else setUsersErr(r.message);
  }
  useEffect(() => { void (async () => { await loadUsers(); })(); }, []);
  return <div className="space-y-4">
    <section className="card p-5"><h2 className="font-semibold text-lg mb-1">Admin username &amp; password</h2>
      <p className="muted text-sm mb-4">Your first username and password come from the server configuration (.env). Change them here any time — after a change, only the new username/password works and you never need to edit .env again.</p>
      <div className="grid sm:grid-cols-[1fr_auto] gap-3 items-end mb-5">
        <Field label="New username" hint="Uses the Current password below to confirm.">
          <Text value={newUsername} onChange={setNewUsername} autoComplete="username" placeholder="new-admin-username" /></Field>
        <button type="button" className="btn" disabled={newUsername.trim().length < 3 || !pw.current || unSave.status.kind === "saving"} onClick={async () => {
          const r = await unSave.run(() => api("/api/admin/password", { method: "POST", body: JSON.stringify({ action: "change-username", newUsername: newUsername.trim(), currentPassword: pw.current }) }), "Username changed. Use the new username next time you sign in.");
          if (r.ok) setNewUsername("");
        }}>Change username</button>
      </div>
      <div className="mb-4"><StatusLine status={unSave.status} /></div>
      <div className="grid sm:grid-cols-3 gap-4">
        <Field label="Current password"><Text type="password" value={pw.current} onChange={(v) => setPw({ ...pw, current: v })} autoComplete="current-password" /></Field>
        <Field label="New password"><Text type="password" value={pw.next} onChange={(v) => setPw({ ...pw, next: v })} autoComplete="new-password" /></Field>
        <Field label="Confirm new password"><Text type="password" value={pw.confirm} onChange={(v) => setPw({ ...pw, confirm: v })} autoComplete="new-password" /></Field>
      </div>
      <div className="flex flex-wrap items-center gap-3 mt-4">
        <button type="button" className="btn" disabled={!pw.current || pw.next.length < 10 || pw.next !== pw.confirm || pwSave.status.kind === "saving"} onClick={async () => {
          const r = await pwSave.run(() => api("/api/admin/password", { method: "POST", body: JSON.stringify({ currentPassword: pw.current, newPassword: pw.next }) }), "Password changed. Use the new password next time you sign in.");
          if (r.ok) setPw({ current: "", next: "", confirm: "" });
        }}>Change password</button>
        {pw.next.length > 0 && pw.next.length < 10 && <span className="muted text-sm">New password needs at least 10 characters.</span>}
        {pw.confirm.length > 0 && pw.next !== pw.confirm && <span className="muted text-sm">New passwords do not match.</span>}
        <StatusLine status={pwSave.status} /></div>
    </section>

    <section className="card p-5"><h2 className="font-semibold text-lg mb-1">Two-factor authentication (2FA)</h2>
      <p className="muted text-sm mb-4">Optional, free, works with any authenticator app (Google Authenticator, Authy, 1Password…). First login is password-only; once enabled you will also enter a 6-digit code.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn" disabled={totp.status.kind === "saving"} onClick={async () => {
          const r = await totp.run(() => api("/api/admin/totp", { method: "POST", body: JSON.stringify({ action: "begin" }) }), "Scan the QR code, then enter a code to enable.");
          if (r.ok) { setQr(String(r.data.qrDataUrl || "")); setSecret(String(r.data.secret || "")); setRecovery([]); }
        }}>Begin 2FA setup</button>
        <button type="button" className="btn-ghost text-red-600" disabled={totp.status.kind === "saving"} onClick={async () => {
          if (!confirm("Disable two-factor authentication? Login will need only the password again.")) return;
          const r = await totp.run(() => api("/api/admin/totp", { method: "POST", body: JSON.stringify({ action: "disable", code }) }), "2FA disabled.");
          if (r.ok) { setQr(""); setSecret(""); setRecovery([]); }
        }}>Disable 2FA</button>
      </div>
      {qr && <div className="mt-4 space-y-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qr} alt="QR code for authenticator app" className="w-44 h-44 rounded-[10px] border bg-white p-2" style={{ borderColor: "var(--line)" }} />
        {secret && <p className="text-sm">Can&apos;t scan? Enter this secret manually: <code className="font-mono break-all">{secret}</code></p>}
      </div>}
      <div className="grid sm:grid-cols-[220px_auto] gap-3 items-end mt-4">
        <Field label="6-digit code" hint="Needed to enable 2FA (and to disable it, if the server asks).">
          <Text value={code} onChange={setCode} inputMode="numeric" autoComplete="one-time-code" placeholder="123456" /></Field>
        <button type="button" className="btn" disabled={!code || totp.status.kind === "saving"} onClick={async () => {
          const r = await totp.run(() => api("/api/admin/totp", { method: "POST", body: JSON.stringify({ action: "enable", code }) }), "2FA enabled.");
          if (r.ok) { setRecovery(Array.isArray(r.data.recoveryCodes) ? (r.data.recoveryCodes as string[]) : []); setQr(""); setSecret(""); setCode(""); }
        }}>Enable 2FA</button>
      </div>
      <div className="mt-3"><StatusLine status={totp.status} /></div>
      {recovery.length > 0 && <div className="card p-4 mt-4" style={{ background: "var(--paper)" }}>
        <p className="font-semibold text-sm mb-2">Recovery codes — shown once. Save them somewhere safe.</p>
        <ul className="font-mono text-sm grid sm:grid-cols-2 gap-1">{recovery.map((c) => <li key={c}>{c}</li>)}</ul>
        <button type="button" className="btn-ghost mt-3 text-sm" onClick={() => navigator.clipboard?.writeText(recovery.join("\n"))}><Copy size={15} /> Copy codes</button>
      </div>}
    </section>

    <section className="card p-5"><h2 className="font-semibold text-lg mb-1">Users (owner only)</h2>
      <p className="muted text-sm mb-4"><strong>Owner</strong> can do everything, including secrets, custom code, users, backup/reset and sales/money stats.
        <strong> Developer</strong> can edit content and settings but cannot see secrets, custom code, users, or sales/money.
        <strong> Viewer</strong> is read-only.</p>
      {usersErr ? <p className="muted text-sm">Could not load users: {usersErr}</p>
        : users.length === 0 ? <p className="muted text-sm mb-4">No extra users yet — only the owner account from the server configuration.</p>
        : <ul className="divide-y mb-4" style={{ borderColor: "var(--line)" }}>{users.map((u) => <li key={u.id || u.username} className="py-2.5 flex items-center gap-3 text-sm">
            <span className="font-medium">{u.username}</span><span className="muted">{u.role}</span>{u.createdAt && <span className="muted text-xs">{u.createdAt}</span>}
            <button type="button" className="btn-ghost !py-1 text-sm text-red-600 ml-auto" onClick={async () => {
              if (!confirm(`Delete user “${u.username}”?`)) return;
              const r = await usersSave.run(() => api("/api/admin/users", { method: "POST", body: JSON.stringify({ action: "delete", username: u.username }) }), "User deleted.");
              if (r.ok) loadUsers();
            }}><Trash2 size={15} /> Delete</button></li>)}</ul>}
      <div className="grid sm:grid-cols-3 gap-4">
        <Field label="New username"><Text value={nu.username} onChange={(v) => setNu({ ...nu, username: v })} autoComplete="off" /></Field>
        <Field label="Password"><Text type="password" value={nu.password} onChange={(v) => setNu({ ...nu, password: v })} autoComplete="new-password" /></Field>
        <Field label="Role"><select className="input" value={nu.role} onChange={(e) => setNu({ ...nu, role: e.target.value as Role })}>
          <option value="developer">Developer</option><option value="viewer">Viewer</option><option value="owner">Owner</option></select></Field>
      </div>
      <div className="flex flex-wrap items-center gap-3 mt-4">
        <button type="button" className="btn" disabled={!nu.username || nu.password.length < 10 || usersSave.status.kind === "saving"} onClick={async () => {
          const r = await usersSave.run(() => api("/api/admin/users", { method: "POST", body: JSON.stringify({ action: "create", ...nu }) }), "User created.");
          if (r.ok) { setNu({ username: "", password: "", role: "viewer" }); loadUsers(); }
        }}><UserPlus size={16} /> Create user</button>
        {nu.password.length > 0 && nu.password.length < 10 && <span className="muted text-sm">Password needs at least 10 characters.</span>}
        <StatusLine status={usersSave.status} /></div>
    </section>
  </div>;
}
