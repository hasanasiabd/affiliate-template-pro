import { requireSession } from "@/components/admin/guard";
import PostsEditor from "@/components/admin/PostsEditor";
import { PageHead, ViewerNotice } from "@/components/admin/ui";
import { getPosts, getProducts } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export default async function Page() {
  const s = await requireSession();
  const [posts, products] = await Promise.all([getPosts(), getProducts()]);
  return <><PageHead title="Blog posts" sub="Guides and articles. Each section can recommend one product." />
    {s.role === "viewer" && <ViewerNotice />}
    <PostsEditor initial={posts} products={products} readOnly={s.role === "viewer"} /></>;
}
