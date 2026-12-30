"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { LayoutDashboard, Rocket, Package, FileText, FolderTree, HelpCircle, Megaphone, Settings, Bot, ShieldCheck, Inbox, Mail, Wrench, LogOut, ExternalLink } from "lucide-react";
import type { Role } from "@/lib/types";
import { api } from "./api";

const NAV: { href: string; label: string; icon: typeof Package; roles: Role[] }[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, roles: ["owner", "developer", "viewer"] },
  { href: "/admin/setup", label: "Setup wizard", icon: Rocket, roles: ["owner", "developer"] },
  { href: "/admin/products", label: "Products", icon: Package, roles: ["owner", "developer", "viewer"] },
  { href: "/admin/posts", label: "Posts", icon: FileText, roles: ["owner", "developer", "viewer"] },
  { href: "/admin/categories", label: "Categories", icon: FolderTree, roles: ["owner", "developer", "viewer"] },
  { href: "/admin/faqs", label: "FAQs", icon: HelpCircle, roles: ["owner", "developer", "viewer"] },
  { href: "/admin/promotions", label: "Promotions", icon: Megaphone, roles: ["owner", "developer", "viewer"] },
  { href: "/admin/settings", label: "Settings", icon: Settings, roles: ["owner", "developer", "viewer"] },
  { href: "/admin/ai", label: "AI assistant", icon: Bot, roles: ["owner", "developer", "viewer"] },
  { href: "/admin/security", label: "Security & users", icon: ShieldCheck, roles: ["owner"] },
  { href: "/admin/inbox", label: "Inbox", icon: Inbox, roles: ["owner", "developer"] },
  { href: "/admin/newsletter", label: "Newsletter", icon: Mail, roles: ["owner", "developer"] },
  { href: "/admin/tools", label: "Tools & backup", icon: Wrench, roles: ["owner", "developer", "viewer"] },
];
export default function AdminShell({ username, role, siteName, children }: { username: string; role: Role; siteName: string; children: ReactNode }) {
  const path = usePathname(); const router = useRouter(); const [busy, setBusy] = useState(false);
  const items = NAV.filter((n) => n.roles.includes(role));
  async function logout() { setBusy(true); await api("/api/admin/login", { method: "DELETE" }); router.push("/admin/login"); router.refresh(); }
  const linkCls = (href: string) => `flex items-center gap-2 px-3 py-2 rounded-[10px] text-sm font-medium whitespace-nowrap ${(href === "/admin" ? path === href : path.startsWith(href)) ? "text-[var(--brand-ink)]" : "hover:opacity-80"}`;
  const linkStyle = (href: string) => (href === "/admin" ? path === href : path.startsWith(href)) ? { background: "var(--brand)" } : undefined;
  return <div className="min-h-screen lg:flex">
    <aside className="lg:w-60 lg:shrink-0 lg:min-h-screen lg:sticky lg:top-0 border-b lg:border-b-0 lg:border-r p-3 lg:p-4" style={{ borderColor: "var(--line)", background: "var(--card)" }}>
      <div className="flex items-center justify-between gap-2 px-1 pb-3">
        <div className="min-w-0"><p className="font-display font-semibold truncate">{siteName || "Admin"}</p><p className="muted text-xs">Admin panel</p></div>
        <Link href="/" className="btn-ghost !px-2 !py-1.5 text-xs" title="View site"><ExternalLink size={14} /> Site</Link>
      </div>
      <nav aria-label="Admin" className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
        {items.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={linkCls(href)} style={linkStyle(href)}><Icon size={17} />{label}</Link>)}
      </nav>
    </aside>
    <div className="flex-1 min-w-0">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b backdrop-blur" style={{ borderColor: "var(--line)", background: "color-mix(in srgb, var(--paper) 88%, transparent)" }}>
        <p className="text-sm truncate">Signed in as <strong>{username}</strong> <span className="muted">· {role}</span>{role === "viewer" && <span className="muted"> · read-only</span>}</p>
        <button type="button" className="btn-ghost !py-1.5 text-sm" onClick={logout} disabled={busy}><LogOut size={15} />{busy ? "Signing out…" : "Log out"}</button>
      </header>
      <main className="px-4 sm:px-6 py-6 max-w-6xl mx-auto w-full">{children}</main>
    </div>
  </div>;
}
