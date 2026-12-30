import type { ReactNode } from "react";
import { requireSession } from "@/components/admin/guard";
import AdminShell from "@/components/admin/AdminShell";
import { getSite } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export default async function PanelLayout({ children }: { children: ReactNode }) {
  const session = await requireSession();
  const site = await getSite().catch(() => null);
  return <AdminShell username={session.username} role={session.role} siteName={site?.siteName || "Admin"}>{children}</AdminShell>;
}
