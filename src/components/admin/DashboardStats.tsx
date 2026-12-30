"use client";
import { useEffect, useState } from "react";
import { Eye, MousePointerClick, TrendingUp } from "lucide-react";
import { api } from "./api";
type Stats = { views?: Record<string, number>; clicks?: Record<string, number>; totalViews?: number; totalClicks?: number; updatedAt?: string; topProducts?: { slug: string; views?: number; clicks?: number }[] };
export default function DashboardStats({ titles, initialSecretStatus, isOwner }: { titles: Record<string, string>; initialSecretStatus: Record<string, boolean>; isOwner: boolean }) {
  const [stats, setStats] = useState<Stats | null>(null); const [err, setErr] = useState("");
  const [secrets, setSecrets] = useState(initialSecretStatus);
  useEffect(() => { (async () => {
    const r = await api("/api/admin/stats");
    if (r.ok) setStats({ ...((r.data.stats as Stats) || {}), topProducts: r.data.topProducts as Stats["topProducts"] }); else setErr(r.message);
    const s = await api("/api/admin/session");
    const ss = (s.data.secretStatus || s.data.secrets) as Record<string, boolean> | undefined;
    if (s.ok && ss && typeof ss === "object") setSecrets((p) => ({ ...p, ...ss }));
  })(); }, []);
  const top = stats?.topProducts?.length ? stats.topProducts.map((t) => ({ slug: t.slug, views: t.views || 0, clicks: t.clicks || 0 }))
    : Object.keys({ ...(stats?.views || {}), ...(stats?.clicks || {}) }).map((slug) => ({ slug, views: stats?.views?.[slug] || 0, clicks: stats?.clicks?.[slug] || 0 }))
      .sort((a, b) => b.clicks - a.clicks || b.views - a.views).slice(0, 5);
  return <>
    <section className="grid sm:grid-cols-2 gap-4 mb-4" aria-label="Traffic">
      <div className="card p-5"><p className="muted text-sm flex items-center gap-2"><Eye size={16} /> Product views</p>
        <p className="font-display text-3xl font-semibold mt-1">{stats ? (stats.totalViews ?? Object.values(stats.views || {}).reduce((a, b) => a + b, 0)) : "—"}</p></div>
      <div className="card p-5"><p className="muted text-sm flex items-center gap-2"><MousePointerClick size={16} /> Affiliate clicks</p>
        <p className="font-display text-3xl font-semibold mt-1">{stats ? (stats.totalClicks ?? Object.values(stats.clicks || {}).reduce((a, b) => a + b, 0)) : "—"}</p></div>
    </section>
    <section className="card p-5 mb-4"><h2 className="font-semibold flex items-center gap-2 mb-3"><TrendingUp size={18} className="brand" /> Top products</h2>
      {err ? <p className="muted text-sm">Stats are not available yet ({err}). Detailed traffic lives in GA4 / Clarity if you connected them.</p>
        : !stats ? <p className="muted text-sm">Loading stats…</p>
        : top.length === 0 ? <p className="muted text-sm">No views or clicks recorded yet. They will appear here as visitors browse.</p>
        : <ul className="divide-y" style={{ borderColor: "var(--line)" }}>{top.map((t) => <li key={t.slug} className="py-2 flex justify-between gap-3 text-sm"><span className="truncate">{titles[t.slug] || t.slug}</span><span className="muted whitespace-nowrap">{t.views} views · {t.clicks} clicks</span></li>)}</ul>}
      {stats?.updatedAt && <p className="muted text-xs mt-3">Last updated {stats.updatedAt}</p>}
    </section>
    <p className="muted text-sm mb-4">AI API key: <strong>{secrets.aiApiKey ? "saved" : "not saved"}</strong> · GitHub token: <strong>{secrets.githubToken ? "saved" : "not saved"}</strong></p>
    {isOwner && <section className="card p-5"><h2 className="font-semibold mb-2">Sales &amp; earnings</h2>
      <p className="muted text-sm">Owner-only. Amazon does not send sales data to this site, so check earnings in your Amazon Associates dashboard. Click counts above show which products send visitors there. (Placeholder for a future earnings import.)</p></section>}
  </>;
}
