import { requireSession } from "@/components/admin/guard";
import { FaqsEditor } from "@/components/admin/Collections";
import { PageHead, ViewerNotice } from "@/components/admin/ui";
import { getFaqs } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export default async function Page() {
  const s = await requireSession();
  return <><PageHead title="FAQs" sub="Site-wide frequently asked questions." />
    {s.role === "viewer" && <ViewerNotice />}
    <FaqsEditor initial={await getFaqs()} readOnly={s.role === "viewer"} /></>;
}
