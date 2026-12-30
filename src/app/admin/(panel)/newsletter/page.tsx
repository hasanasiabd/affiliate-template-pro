import { requireSession } from "@/components/admin/guard";
import { NewsletterPanel } from "@/components/admin/InboxNewsletter";
import { PageHead, OwnerNotice } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export default async function Page() {
  const s = await requireSession();
  return <><PageHead title="Newsletter" sub="Subscribers, stored encrypted. Export a CSV to use with your email service." />
    {s.role === "viewer" ? <OwnerNotice what="The subscriber list" /> : <NewsletterPanel />}</>;
}
