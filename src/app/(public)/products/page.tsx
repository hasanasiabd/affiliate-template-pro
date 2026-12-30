import type { Metadata } from "next";
import { getCategories, getProducts, getSite } from "@/lib/catalog";
import { toCardProduct } from "@/components/public/map-product";
import ProductExplorer from "@/components/public/ProductExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All reviews",
  description:
    "Every product we have reviewed, filterable by category and budget. Honest pros, cons and a plain verdict on each one.",
};

export default async function ProductsPage() {
  const [site, products, categories] = await Promise.all([
    getSite(),
    getProducts(),
    getCategories(),
  ]);
  const cards = products.map((p) => toCardProduct(p, site, categories));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-bold">All reviews</h1>
      <p className="muted mt-3 max-w-2xl text-lg leading-relaxed">
        {products.length} products, each with a verdict, the downsides we found, and who should
        skip it. Search, filter by budget, or sort by score.
      </p>

      {categories.length > 0 ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => {
            const count = products.filter((p) => p.category === c.slug).length;
            return (
              <div key={c.slug} className="border-l-2 border-[var(--brand)] pl-4">
                <h2 className="font-display text-lg font-semibold">
                  {c.name}{" "}
                  <span className="muted text-sm font-normal">
                    ({count} {count === 1 ? "review" : "reviews"})
                  </span>
                </h2>
                <p className="muted mt-1 text-sm leading-relaxed">{c.description}</p>
              </div>
            );
          })}
        </div>
      ) : null}

      <div className="mt-10">
        <ProductExplorer products={cards} categories={categories} />
      </div>
    </div>
  );
}
