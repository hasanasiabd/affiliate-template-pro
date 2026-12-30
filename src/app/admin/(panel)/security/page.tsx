import { requireSession } from "@/components/admin/guard";
import SecurityPanel from "@/components/admin/SecurityPanel";
import { PageHead, OwnerNotice } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export default async function Page() {
  const s = await requireSession();
  return <><PageHead title="Security & users" sub="Two-factor authentication and admin user roles." />
    {s.role === "owner" ? <SecurityPanel /> : <OwnerNotice what="Two-factor settings and user management" />}</>;
}
