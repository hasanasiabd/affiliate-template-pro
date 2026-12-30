import { requireSession } from "@/components/admin/guard";
import SetupWizard from "@/components/admin/SetupWizard";
import { PageHead } from "@/components/admin/ui";
import { getSite, getTracking, getAiConfig } from "@/lib/catalog";
import { readData } from "@/lib/store";
import { secretStatus } from "@/lib/secrets";
import type { GithubConfig } from "@/lib/types";
export const dynamic = "force-dynamic";
export default async function Page() {
  const s = await requireSession();
  if (s.role === "viewer") return <><PageHead title="Setup wizard" /><p className="muted text-sm">Viewers cannot run setup. Ask the owner or a developer.</p></>;
  const [site, tracking, ai, github, secrets] = await Promise.all([getSite(), getTracking(), getAiConfig(),
    readData<GithubConfig>("github.json").catch(() => ({ owner: "", repo: "", branch: "main" })),
    secretStatus().catch(() => ({} as Record<string, boolean>))]);
  return <><PageHead title="Setup wizard" sub="A few steps to make this site yours. Every step is skippable — finish later in Settings." />
    <SetupWizard site={site} tracking={tracking} ai={ai} github={github} role={s.role} secretStatus={secrets} /></>;
}
