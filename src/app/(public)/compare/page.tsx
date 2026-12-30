import type { Metadata } from "next";
import { getCategories, getProducts, getSite } from "@/lib/catalog";
import { toCardProduct } from "@/components/public/map-product";
import CompareTool, { type CompareProduct } from "@/components/public/CompareTool";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Compare products",
  description:
    "Put up to three reviewed products side by side — price, rating, verdict, pros and cons — and see which one fits you.",
};

export default async function ComparePage() {
  const [site, products, categories] = await Promise.all([
    getSite(),
    getProducts(),
    getCategories(),
  ]);
  const compareProducts: CompareProduct[] = products.map((p) => ({
    ...toCardProduct(p, site, categories),
    quickVerdict: p.quickVerdict,
    pros: p.pros,
    cons: p.cons,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-bold">Compare before you buy</h1>
      <p className="muted mt-3 max-w-2xl text-lg leading-relaxed">
        Pick up to three products. The table shows what our reviews found — including the cons,
        which is where most buying mistakes hide.
      </p>
      <div className="mt-8">
        <CompareTool products={compareProducts} />
      </div>
    </div>
  );
}
