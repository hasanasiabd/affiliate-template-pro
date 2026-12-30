import { requireSession } from "@/components/admin/guard";
import ProductsEditor from "@/components/admin/ProductsEditor";
import { PageHead, ViewerNotice } from "@/components/admin/ui";
import { getProducts, getCategories } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export default async function Page() {
  const s = await requireSession();
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  return <><PageHead title="Products" sub="Edit every field, then save all products at once. Demo links (#demo-link) render as demo, never as real affiliate links." />
    {s.role === "viewer" && <ViewerNotice />}
    <ProductsEditor initial={products} categories={categories} readOnly={s.role === "viewer"} /></>;
}
