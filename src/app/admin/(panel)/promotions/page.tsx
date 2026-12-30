import { requireSession } from "@/components/admin/guard";
import { PromotionsEditor } from "@/components/admin/Collections";
import { PageHead, ViewerNotice } from "@/components/admin/ui";
import { getPromotions } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export default async function Page() {
  const s = await requireSession();
  return <><PageHead title="Promotions" sub="Offers the AI assistant may mention in chat, always honestly marked as a promotion." />
    {s.role === "viewer" && <ViewerNotice />}
    <PromotionsEditor initial={await getPromotions()} readOnly={s.role === "viewer"} /></>;
}
