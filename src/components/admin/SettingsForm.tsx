"use client";
import { useState } from "react";
import { Plus, Trash2, TriangleAlert } from "lucide-react";
import type { SiteConfig, TrackingConfig, GithubConfig, Role } from "@/lib/types";
import { saveData } from "./api";
import { Field, Text, Area, Check, SecretField, StatusLine, useSaver, OwnerNotice } from "./ui";

export default function SettingsForm({ site: s0, tracking: t0, github: g0, role, secretStatus }: {
  site: SiteConfig; tracking: TrackingConfig; github: GithubConfig; role: Role; secretStatus: Record<string, boolean>;
}) {
  const readOnly = role === "viewer"; const owner = role === "owner";
  const [site, setSite] = useState(s0); const [tracking, setTracking] = useState(t0); const [github, setGithub] = useState(g0);
  const [tags, setTags] = useState(Object.entries(s0.amazonTags).map(([m, t]) => ({ m, t })));
  const siteSave = useSaver(); const trackSave = useSaver(); const ghSave = useSaver();
  const S = (patch: Partial<SiteConfig>) => setSite({ ...site, ...patch });
  return <div className="space-y-4">
    <section className="card p-5"><h2 className="font-semibold text-lg mb-4">Site &amp; brand</h2>
      <fieldset disabled={readOnly} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Site name"><Text value={site.siteName} onChange={(v) => S({ siteName: v })} /></Field>
          <Field label="Logo text"><Text value={site.logoText} onChange={(v) => S({ logoText: v })} /></Field>
          <Field label="Tagline"><Text value={site.tagline} onChange={(v) => S({ tagline: v })} /></Field>
          <Field label="Niche"><Text value={site.niche} onChange={(v) => S({ niche: v })} placeholder="Ergonomic desk gear" /></Field>
          <Field label="Site URL"><Text value={site.siteUrl} onChange={(v) => S({ siteUrl: v })} placeholder="https://example.com" /></Field>
          <Field label="Contact email" hint="Contact-form messages are addressed to this email and stored in the admin inbox."><Text type="email" value={site.contactEmail} onChange={(v) => S({ contactEmail: v })} /></Field>
          <Field label="Brand colour"><div className="flex gap-2">
            <input type="color" aria-label="Brand colour picker" className="h-10 w-12 rounded-[10px] border shrink-0" style={{ borderColor: "var(--line)", background: "var(--card)" }}
              value={/^#[0-9a-f]{6}$/i.test(site.brandColor) ? site.brandColor : "#0f766e"} onChange={(e) => S({ brandColor: e.target.value })} />
            <Text value={site.brandColor} onChange={(v) => S({ brandColor: v })} placeholder="#0f766e" /></div></Field>
          <Check label="Setup complete" checked={site.setupComplete} onChange={(v) => S({ setupComplete: v })} />
        </div>
        <Field label="Site description"><Area rows={3} value={site.description} onChange={(v) => S({ description: v })} /></Field>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Author name"><Text value={site.author.name} onChange={(v) => S({ author: { ...site.author, name: v } })} /></Field>
          <Field label="Author role"><Text value={site.author.role} onChange={(v) => S({ author: { ...site.author, role: v } })} /></Field>
        </div>
        <Field label="Author bio"><Area rows={3} value={site.author.bio} onChange={(v) => S({ author: { ...site.author, bio: v } })} /></Field>
        <Field label="Affiliate disclosure"><Area rows={3} value={site.disclosure} onChange={(v) => S({ disclosure: v })} /></Field>
        <div><h3 className="font-semibold mb-2">Amazon Associates tags</h3>
          <div className="space-y-2">{tags.map((row, i) => <div key={i} className="flex gap-2">
            <Text value={row.m} aria-label="Marketplace" placeholder="amazon.com" onChange={(v) => setTags(tags.map((x, j) => j === i ? { ...x, m: v } : x))} />
            <Text value={row.t} aria-label="Associates tag" placeholder="yourtag-20" onChange={(v) => setTags(tags.map((x, j) => j === i ? { ...x, t: v } : x))} />
            <button type="button" className="btn-ghost shrink-0" aria-label="Remove marketplace" onClick={() => setTags(tags.filter((_, j) => j !== i))}><Trash2 size={15} /></button></div>)}</div>
          <button type="button" className="btn-ghost mt-2 text-sm" onClick={() => setTags([...tags, { m: "", t: "" }])}><Plus size={15} /> Add marketplace</button>
          <div className="mt-3 max-w-xs"><Field label="Default marketplace"><select className="input" value={site.defaultMarketplace} onChange={(e) => S({ defaultMarketplace: e.target.value })}>
            {tags.filter((r) => r.m).map((r) => <option key={r.m} value={r.m}>{r.m}</option>)}</select></Field></div>
        </div>
        {owner ? <div className="space-y-4 pt-2">
          <p className="flex gap-2 text-sm"><TriangleAlert size={18} className="amber shrink-0" /><span><strong>Custom code (owner only).</strong> Custom JavaScript runs on every visitor&apos;s browser. Only paste code you trust — bad code can break the site or steal visitor data.</span></p>
          <Field label="Custom CSS"><Area rows={5} value={site.customCss} onChange={(v) => S({ customCss: v })} spellCheck={false} className="input font-mono text-xs" placeholder="/* your CSS */" /></Field>
          <Field label="Custom JavaScript"><Area rows={5} value={site.customJs} onChange={(v) => S({ customJs: v })} spellCheck={false} className="input font-mono text-xs" placeholder="// your JS" /></Field>
        </div> : <OwnerNotice what="Custom CSS/JS" />}
      </fieldset>
      {!readOnly && <div className="flex flex-wrap items-center gap-3 mt-5">
        <button type="button" className="btn" disabled={siteSave.status.kind === "saving"}
          onClick={() => siteSave.run(() => saveData("site.json", { ...site, amazonTags: Object.fromEntries(tags.filter((r) => r.m.trim()).map((r) => [r.m.trim(), r.t.trim()])) }), "Site settings saved.")}>
          {siteSave.status.kind === "saving" ? "Saving…" : "Save site settings"}</button><StatusLine status={siteSave.status} /></div>}
    </section>

    <section className="card p-5"><h2 className="font-semibold text-lg mb-1">Tracking &amp; verification</h2>
      <p className="muted text-sm mb-4">Public IDs only — these are meant to be visible in the page source. Never paste a secret key here.</p>
      <fieldset disabled={readOnly} className="grid sm:grid-cols-2 gap-4">
        <Field label="Google Analytics 4 ID"><Text value={tracking.ga4Id} onChange={(v) => setTracking({ ...tracking, ga4Id: v })} placeholder="G-XXXXXXXXXX" /></Field>
        <Field label="Meta Pixel ID"><Text value={tracking.metaPixelId} onChange={(v) => setTracking({ ...tracking, metaPixelId: v })} /></Field>
        <Field label="Microsoft Clarity ID"><Text value={tracking.clarityId} onChange={(v) => setTracking({ ...tracking, clarityId: v })} /></Field>
        <Field label="Google site verification"><Text value={tracking.googleVerification} onChange={(v) => setTracking({ ...tracking, googleVerification: v })} /></Field>
        <Field label="Bing site verification"><Text value={tracking.bingVerification} onChange={(v) => setTracking({ ...tracking, bingVerification: v })} /></Field>
      </fieldset>
      {!readOnly && <div className="flex flex-wrap items-center gap-3 mt-5">
        <button type="button" className="btn" disabled={trackSave.status.kind === "saving"} onClick={() => trackSave.run(() => saveData("tracking.json", tracking), "Tracking saved.")}>
          {trackSave.status.kind === "saving" ? "Saving…" : "Save tracking"}</button><StatusLine status={trackSave.status} /></div>}
    </section>

    <section className="card p-5"><h2 className="font-semibold text-lg mb-1">GitHub sync</h2>
      <p className="muted text-sm mb-4">Your own private repository. Admin changes are committed there so they survive redeploys on hosts with a read-only filesystem.</p>
      <fieldset disabled={readOnly} className="grid sm:grid-cols-3 gap-4">
        <Field label="GitHub owner"><Text value={github.owner} onChange={(v) => setGithub({ ...github, owner: v })} placeholder="your-username" /></Field>
        <Field label="Repository"><Text value={github.repo} onChange={(v) => setGithub({ ...github, repo: v })} placeholder="my-affiliate-site" /></Field>
        <Field label="Branch"><Text value={github.branch} onChange={(v) => setGithub({ ...github, branch: v })} placeholder="main" /></Field>
      </fieldset>
      {!readOnly && <div className="flex flex-wrap items-center gap-3 mt-5">
        <button type="button" className="btn" disabled={ghSave.status.kind === "saving"} onClick={() => ghSave.run(() => saveData("github.json", github), "GitHub settings saved.")}>
          {ghSave.status.kind === "saving" ? "Saving…" : "Save GitHub settings"}</button><StatusLine status={ghSave.status} /></div>}
      <div className="mt-4">{owner
        ? <SecretField name="githubToken" label="GitHub token (owner only)" saved={Boolean(secretStatus.githubToken)} hint="Fine-grained token with Contents read/write on this one repository only. Stored encrypted, never displayed." />
        : <OwnerNotice what="The GitHub token" />}</div>
    </section>
  </div>;
}
