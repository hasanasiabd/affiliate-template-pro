import { requireSession } from "@/components/admin/guard";
import AiForm from "@/components/admin/AiForm";
import { PageHead, ViewerNotice } from "@/components/admin/ui";
import { getAiConfig } from "@/lib/catalog";
import { secretStatus } from "@/lib/secrets";
export const dynamic = "force-dynamic";
export default async function Page() {
  const s = await requireSession();
  const [ai, secrets] = await Promise.all([getAiConfig(), secretStatus().catch(() => ({} as Record<string, boolean>))]);
  return <><PageHead title="AI assistant" sub="Your own provider and API key. Paid keys are faster and more reliable; free keys are slower and limited." />
    {s.role === "viewer" && <ViewerNotice />}
    <AiForm initial={ai} role={s.role} secretStatus={secrets} /></>;
}
