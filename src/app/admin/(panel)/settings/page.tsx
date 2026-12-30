import { requireSession } from "@/components/admin/guard";
import SettingsForm from "@/components/admin/SettingsForm";
import { PageHead, ViewerNotice } from "@/components/admin/ui";
import { getSite, getTracking } from "@/lib/catalog";
import { readData } from "@/lib/store";
import { secretStatus } from "@/lib/secrets";
import type { GithubConfig } from "@/lib/types";
export const dynamic = "force-dynamic";
export default async function Page() {
  const s = await requireSession();
  const [site, tracking, github, secrets] = await Promise.all([getSite(), getTracking(),
    readData<GithubConfig>("github.json").catch(() => ({ owner: "", repo: "", branch: "main" })),
    secretStatus().catch(() => ({} as Record<string, boolean>))]);
  return <><PageHead title="Settings" sub="Brand, Amazon tags, tracking IDs, GitHub sync and (owner only) custom code." />
    {s.role === "viewer" && <ViewerNotice />}
    <SettingsForm site={site} tracking={tracking} github={github} role={s.role} secretStatus={secrets} /></>;
}
