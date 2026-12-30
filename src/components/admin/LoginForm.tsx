"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { api } from "./api";
import { Field, Text, StatusLine, useSaver } from "./ui";
export default function LoginForm({ siteName }: { siteName: string }) {
  const router = useRouter(); const { status, setStatus } = useSaver();
  const [username, setUsername] = useState(""); const [password, setPassword] = useState(""); const [code, setCode] = useState(""); const [needs2fa, setNeeds2fa] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setStatus({ kind: "saving", text: "Signing in…" });
    const r = await api("/api/admin/login", { method: "POST", body: JSON.stringify({ username, password, ...(needs2fa && code ? { code } : {}) }) });
    if (r.data.needs2fa) { setNeeds2fa(true); setStatus(typeof r.data.error === "string" ? { kind: "error", text: r.data.error } : { kind: "idle" }); return; }
    if (!r.ok) { setStatus({ kind: "error", text: r.message }); return; }
    setStatus({ kind: "ok", text: "Signed in." });
    router.push(r.data.setupComplete === false ? "/admin/setup" : "/admin"); router.refresh();
  }
  return <main className="min-h-screen grid place-items-center px-4 py-10">
    <form onSubmit={submit} className="card p-6 sm:p-8 w-full max-w-sm space-y-4 rise">
      <div><div className="brand mb-2"><KeyRound size={26} /></div>
        <h1 className="font-display text-2xl font-semibold">{siteName || "Admin"} sign in</h1>
        <p className="muted text-sm mt-1">First login needs only your username and password. If you later turn on two-factor authentication, a code field will appear here.</p></div>
      <Field label="Username"><Text value={username} onChange={setUsername} autoComplete="username" required autoFocus /></Field>
      <Field label="Password"><Text type="password" value={password} onChange={setPassword} autoComplete="current-password" required /></Field>
      {needs2fa && <Field label="Two-factor code" hint="6-digit code from your authenticator app, or a recovery code.">
        <Text value={code} onChange={setCode} inputMode="numeric" autoComplete="one-time-code" required autoFocus placeholder="123456" /></Field>}
      <StatusLine status={status} />
      <button className="btn w-full justify-center" disabled={status.kind === "saving"}>{status.kind === "saving" ? "Signing in…" : needs2fa ? "Verify and sign in" : "Sign in"}</button>
    </form></main>;
}
