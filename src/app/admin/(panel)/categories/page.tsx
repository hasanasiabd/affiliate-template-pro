import { requireSession } from "@/components/admin/guard";
import { CategoriesEditor } from "@/components/admin/Collections";
import { PageHead, ViewerNotice } from "@/components/admin/ui";
import { getCategories } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export default async function Page() {
  const s = await requireSession();
  return <><PageHead title="Categories" sub="Product categories shown across the site." />
    {s.role === "viewer" && <ViewerNotice />}
    <CategoriesEditor initial={await getCategories()} readOnly={s.role === "viewer"} /></>;
}
