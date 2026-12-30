import Link from "next/link";
import { CheckCircle2, Circle, Package, FileText } from "lucide-react";
import { requireSession } from "@/components/admin/guard";
import DashboardStats from "@/components/admin/DashboardStats";
import { PageHead, ViewerNotice } from "@/components/admin/ui";
import { getSite, getProducts, getPosts, getTracking, getAiConfig } from "@/lib/catalog";
import { readData } from "@/lib/store";
import { secretStatus } from "@/lib/secrets";
import type { GithubConfig } from "@/lib/types";
export const dynamic = "force-dynamic";
export default async function DashboardPage() {
  const session = await requireSession();
  const [site, products, posts, tracking, ai, github, secrets] = await Promise.all([
    getSite(), getProducts(), getPosts(), getTracking(), getAiConfig(),
    readData<GithubConfig>("github.json").catch(() => ({ owner: "", repo: "", branch: "main" })),
    secretStatus().catch(() => ({} as Record<string, boolean>)),
  ]);
  const checks: [string, boolean, string][] = [
    ["Setup wizard finished", site.setupComplete, "/admin/setup"],
    ["Brand name & niche set", Boolean(site.siteName && site.niche), "/admin/settings"],
    ["Contact email set", Boolean(site.contactEmail), "/admin/settings"],
    ["Amazon Associates tag added", Object.values(site.amazonTags).some(Boolean), "/admin/settings"],
    ["AI assistant configured (model + key)", Boolean(ai.model && secrets.aiApiKey), "/admin/ai"],
    ["Analytics / pixel IDs added", Boolean(tracking.ga4Id || tracking.metaPixelId || tracking.clarityId), "/admin/settings"],
    ["GitHub sync configured (owner/repo + token)", Boolean(github.owner && github.repo && secrets.githubToken), "/admin/settings"],
    ["At least one real (non-demo) product", products.some((p) => !p.demo && p.affiliateUrl && !p.affiliateUrl.startsWith("#")), "/admin/products"],
  ];
  const done = checks.filter((c) => c[1]).length;
  return <>
    <PageHead title="Dashboard" sub={`Welcome back, ${session.username}. Here is how ${site.siteName} is doing.`} />
    {session.role === "viewer" && <ViewerNotice />}
    {!site.setupComplete && session.role !== "viewer" && <div className="card p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm"><strong>First-time setup is not finished.</strong> <span className="muted">It takes a few minutes and you can skip any step.</span></p>
      <Link className="btn" href="/admin/setup">Open setup wizard</Link></div>}
    <section className="grid sm:grid-cols-2 gap-4 mb-4">
      <Link href="/admin/products" className="card lift p-5 block"><p className="muted text-sm flex items-center gap-2"><Package size={16} /> Products</p><p className="font-display text-3xl font-semibold mt-1">{products.length}</p></Link>
      <Link href="/admin/posts" className="card lift p-5 block"><p className="muted text-sm flex items-center gap-2"><FileText size={16} /> Blog posts</p><p className="font-display text-3xl font-semibold mt-1">{posts.length}</p></Link>
    </section>
    <DashboardStats titles={Object.fromEntries(products.map((p) => [p.slug, p.title]))} initialSecretStatus={secrets} isOwner={session.role === "owner"} />
    <section className="card p-5 mt-4"><h2 className="font-semibold mb-1">Setup checklist</h2>
      <p className="muted text-sm mb-3">{done} of {checks.length} done.</p>
      <ul className="space-y-2">{checks.map(([label, ok, href]) => <li key={label} className="flex items-center gap-2 text-sm">
        {ok ? <CheckCircle2 size={17} className="brand shrink-0" /> : <Circle size={17} className="muted shrink-0" />}
        <span className={ok ? "muted" : ""}>{label}</span>{!ok && session.role !== "viewer" && <Link className="brand font-semibold ml-auto" href={href}>Do it →</Link>}</li>)}</ul>
    </section>
    <section className="flex flex-wrap gap-2 mt-4">
      {[["/admin/products", "Edit products"], ["/admin/posts", "Write a post"], ["/admin/settings", "Site settings"], ["/admin/ai", "AI assistant"], ...(session.role !== "viewer" ? [["/admin/inbox", "Inbox"], ["/admin/newsletter", "Newsletter"]] as [string, string][] : [])]
        .map(([href, label]) => <Link key={href} href={href} className="btn-ghost text-sm">{label}</Link>)}
    </section>
  </>;
}
