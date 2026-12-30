import { requireSession } from "@/components/admin/guard";
import ToolsPanel from "@/components/admin/ToolsPanel";
import { PageHead, ViewerNotice } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export default async function Page() {
  const s = await requireSession();
  return <><PageHead title="Tools & backup" sub="Backup/restore, demo reset and media upload." />
    {s.role === "viewer" && <ViewerNotice />}
    <ToolsPanel role={s.role} /></>;
}
