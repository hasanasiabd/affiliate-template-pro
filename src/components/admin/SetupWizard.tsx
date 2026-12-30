"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import type { SiteConfig, TrackingConfig, AiConfig, GithubConfig, Role } from "@/lib/types";
import { saveData, saveSecret, type ApiResult } from "./api";
import { Field, Text, Area, StatusLine, useSaver } from "./ui";

const STEPS = ["Brand & niche", "Amazon tag", "AI assistant", "Tracking pixels", "GitHub sync", "Two-factor (optional)", "Finish"];
export default function SetupWizard({ site: s0, tracking: t0, ai: a0, github: g0, role, secretStatus }: {
  site: SiteConfig; tracking: TrackingConfig; ai: AiConfig; github: GithubConfig; role: Role; secretStatus: Record<string, boolean>;
}) {
  const router = useRouter(); const owner = role === "owner";
  const [step, setStep] = useState(0);
  const [site, setSite] = useState(s0); const [tracking, setTracking] = useState(t0);
  const [ai, setAi] = useState(a0); const [github, setGithub] = useState(g0);
  const [aiKey, setAiKey] = useState(""); const [ghToken, setGhToken] = useState("");
  const { status, setStatus, run } = useSaver();
  const S = (p: Partial<SiteConfig>) => setSite({ ...site, ...p });

  async function saveStep(): Promise<boolean> {
    const jobs: (() => Promise<ApiResult>)[] = [];
    if (step === 0 || step === 1) jobs.push(() => saveData("site.json", site));
    if (step === 2) { jobs.push(() => saveData("ai.json", ai)); if (owner && aiKey) jobs.push(() => saveSecret("aiApiKey", aiKey)); }
    if (step === 3) jobs.push(() => saveData("tracking.json", tracking));
    if (step === 4) { jobs.push(() => saveData("github.json", github)); if (owner && ghToken) jobs.push(() => saveSecret("githubToken", ghToken)); }
    for (const j of jobs) { const r = await run(j, "Step saved."); if (!r.ok) return false; }
    if (jobs.length === 0) setStatus({ kind: "idle" });
    return true;
  }
  async function next(save: boolean) { if (!save || await saveStep()) { setStatus({ kind: "idle" }); setStep(Math.min(STEPS.length - 1, step + 1)); } }
  async function finish() {
    const r = await run(() => saveData("site.json", { ...site, setupComplete: true }), "Setup complete. Welcome aboard!");
    if (r.ok) { router.push("/admin"); router.refresh(); }
  }
  return <div className="card p-5 sm:p-6 max-w-2xl">
    <ol className="flex flex-wrap gap-1.5 mb-6" aria-label="Setup progress">
      {STEPS.map((label, i) => <li key={label}><button type="button" onClick={() => setStep(i)}
        className={`text-xs font-semibold px-2.5 py-1.5 rounded-full border ${i === step ? "text-[var(--brand-ink)]" : i < step ? "brand" : "muted"}`}
        style={{ borderColor: "var(--line)", background: i === step ? "var(--brand)" : "transparent" }}>{i + 1}. {label}</button></li>)}
    </ol>
    <h2 className="font-display text-xl font-semibold mb-4">{STEPS[step]}</h2>
    <div className="space-y-4">
      {step === 0 && <>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Site / brand name"><Text value={site.siteName} onChange={(v) => S({ siteName: v })} /></Field>
          <Field label="Logo text"><Text value={site.logoText} onChange={(v) => S({ logoText: v })} /></Field>
          <Field label="Your niche"><Text value={site.niche} onChange={(v) => S({ niche: v })} placeholder="e.g. Ergonomic desk gear" /></Field>
          <Field label="Contact email"><Text type="email" value={site.contactEmail} onChange={(v) => S({ contactEmail: v })} /></Field>
          <Field label="Tagline"><Text value={site.tagline} onChange={(v) => S({ tagline: v })} /></Field>
          <Field label="Brand colour"><div className="flex gap-2">
            <input type="color" aria-label="Brand colour picker" className="h-10 w-12 rounded-[10px] border shrink-0" style={{ borderColor: "var(--line)", background: "var(--card)" }}
              value={/^#[0-9a-f]{6}$/i.test(site.brandColor) ? site.brandColor : "#0f766e"} onChange={(e) => S({ brandColor: e.target.value })} />
            <Text value={site.brandColor} onChange={(v) => S({ brandColor: v })} /></div></Field>
        </div>
        <Field label="Short description"><Area rows={3} value={site.description} onChange={(v) => S({ description: v })} /></Field></>}
      {step === 1 && <>
        <p className="muted text-sm">Your Amazon Associates tag is added to Amazon links automatically. No account yet? Skip this and add it later in Settings — demo links stay demo links until then.</p>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Default marketplace"><select className="input" value={site.defaultMarketplace} onChange={(e) => S({ defaultMarketplace: e.target.value })}>
            {Object.keys(site.amazonTags).map((m) => <option key={m} value={m}>{m}</option>)}</select></Field>
          <Field label={`Associates tag for ${site.defaultMarketplace}`}><Text value={site.amazonTags[site.defaultMarketplace] || ""}
            onChange={(v) => S({ amazonTags: { ...site.amazonTags, [site.defaultMarketplace]: v } })} placeholder="yourtag-20" /></Field>
        </div></>}
      {step === 2 && <>
        <p className="muted text-sm">Bring your own API key from any provider. Paid keys are faster and more reliable; free keys are slower and limited. Skip to set this up later.</p>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Provider"><select className="input" value={ai.provider} onChange={(e) => setAi({ ...ai, provider: e.target.value })}>
            {[["openrouter", "OpenRouter"], ["openai", "OpenAI / ChatGPT"], ["perplexity", "Perplexity"], ["gemini", "Google Gemini"], ["custom", "Custom"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
          <Field label="Model"><Text value={ai.model} onChange={(v) => setAi({ ...ai, model: v })} placeholder="Model ID from your provider" /></Field>
        </div>
        {owner ? <Field label="API key" hint={secretStatus.aiApiKey ? "A key is already saved — leave blank to keep it." : "Stored encrypted, never displayed."}>
          <Text type="password" autoComplete="new-password" value={aiKey} onChange={setAiKey} placeholder={secretStatus.aiApiKey ? "•••••••• (saved)" : "Paste your key"} /></Field>
          : <p className="muted text-sm">Only the owner can save the API key. You can pick the provider and model; ask the owner to add the key.</p>}</>}
      {step === 3 && <>
        <p className="muted text-sm">Public tracking IDs (safe to show in page source). All optional.</p>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Google Analytics 4 ID"><Text value={tracking.ga4Id} onChange={(v) => setTracking({ ...tracking, ga4Id: v })} placeholder="G-XXXXXXXXXX" /></Field>
          <Field label="Meta Pixel ID"><Text value={tracking.metaPixelId} onChange={(v) => setTracking({ ...tracking, metaPixelId: v })} /></Field>
          <Field label="Microsoft Clarity ID"><Text value={tracking.clarityId} onChange={(v) => setTracking({ ...tracking, clarityId: v })} /></Field>
        </div></>}
      {step === 4 && <>
        <p className="muted text-sm">Connect <strong>your own private</strong> GitHub repository so admin changes are committed there and survive redeploys. Nothing goes to anyone else&apos;s GitHub.</p>
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="GitHub owner"><Text value={github.owner} onChange={(v) => setGithub({ ...github, owner: v })} /></Field>
          <Field label="Repository"><Text value={github.repo} onChange={(v) => setGithub({ ...github, repo: v })} /></Field>
          <Field label="Branch"><Text value={github.branch} onChange={(v) => setGithub({ ...github, branch: v })} /></Field>
        </div>
        {owner ? <Field label="GitHub token" hint={secretStatus.githubToken ? "A token is already saved — leave blank to keep it." : "Fine-grained token, Contents read/write on this repo only. Stored encrypted."}>
          <Text type="password" autoComplete="new-password" value={ghToken} onChange={setGhToken} placeholder={secretStatus.githubToken ? "•••••••• (saved)" : "github_pat_…"} /></Field>
          : <p className="muted text-sm">Only the owner can save the GitHub token.</p>}</>}
      {step === 5 && <p className="muted text-sm">Two-factor authentication (authenticator app) is optional but recommended.
        {owner ? <> Set it up any time in <Link className="brand font-semibold" href="/admin/security">Security &amp; users</Link>.</> : " Only the owner can enable it, in Security & users."}
        {" "}Your first login needed only a password; after enabling 2FA you will also enter a 6-digit code.</p>}
      {step === 6 && <div className="space-y-2 text-sm">
        <p className="flex gap-2"><CheckCircle2 size={18} className="brand shrink-0" /> Brand: <strong>{site.siteName}</strong> · Niche: <strong>{site.niche || "not set"}</strong></p>
        <p className="muted">Everything here can be changed later in Settings, AI assistant and Security. Finishing marks setup as complete and takes you to the dashboard. Demo products stay clearly marked as demo until you replace them.</p>
      </div>}
    </div>
    <StatusLine status={status} />
    <div className="flex flex-wrap items-center gap-2 mt-6 pt-4 border-t" style={{ borderColor: "var(--line)" }}>
      {step > 0 && <button type="button" className="btn-ghost" onClick={() => setStep(step - 1)}><ArrowLeft size={16} /> Back</button>}
      <Link href="/admin" className="muted text-sm font-medium px-2">Finish later</Link>
      <span className="flex-1" />
      {step < STEPS.length - 1 && <>
        <button type="button" className="btn-ghost" disabled={status.kind === "saving"} onClick={() => next(false)}>Skip step</button>
        <button type="button" className="btn" disabled={status.kind === "saving"} onClick={() => next(true)}>{status.kind === "saving" ? "Saving…" : "Save & continue"} <ArrowRight size={16} /></button></>}
      {step === STEPS.length - 1 && <button type="button" className="btn" disabled={status.kind === "saving"} onClick={finish}>{status.kind === "saving" ? "Saving…" : "Finish setup"}</button>}
    </div>
  </div>;
}
