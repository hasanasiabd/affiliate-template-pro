import { requireSession } from "@/components/admin/guard";
import { InboxPanel } from "@/components/admin/InboxNewsletter";
import { PageHead, OwnerNotice } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export default async function Page() {
  const s = await requireSession();
  return <><PageHead title="Inbox" sub="Contact-form messages, decrypted for you." />
    {s.role === "viewer" ? <OwnerNotice what="The inbox" /> : <InboxPanel />}</>;
}
