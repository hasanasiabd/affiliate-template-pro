"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import ProductCard, { type CardProduct } from "./ProductCard";
import type { Category } from "@/lib/types";

const BUDGETS = [
  { id: "any", label: "Any budget", test: () => true },
  { id: "under-50", label: "Under $50", test: (p: number) => p > 0 && p < 50 },
  { id: "50-100", label: "$50 – $100", test: (p: number) => p >= 50 && p <= 100 },
  { id: "100-200", label: "$100 – $200", test: (p: number) => p > 100 && p <= 200 },
  { id: "over-200", label: "Over $200", test: (p: number) => p > 200 },
] as const;

const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "rating", label: "Highest rated" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
] as const;

function priceOf(p: CardProduct): number {
  const n = parseFloat(p.price.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export default function ProductExplorer({
  products,
  categories,
}: {
  products: CardProduct[];
  categories: Category[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [budget, setBudget] = useState<string>("any");
  const [sort, setSort] = useState<string>("featured");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const budgetTest = BUDGETS.find((b) => b.id === budget)?.test ?? BUDGETS[0].test;
    const filtered = products.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (!budgetTest(priceOf(p))) return false;
      if (q && !`${p.title} ${p.brand} ${p.tagline} ${p.categoryName}`.toLowerCase().includes(q))
        return false;
      return true;
    });
    const sorted = [...filtered];
    switch (sort) {
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case "price-asc":
        sorted.sort((a, b) => priceOf(a) - priceOf(b));
        break;
      case "price-desc":
        sorted.sort((a, b) => priceOf(b) - priceOf(a));
        break;
      default:
        sorted.sort(
          (a, b) =>
            Number(Boolean(b.badge)) - Number(Boolean(a.badge)) || b.rating - a.rating,
        );
    }
    return sorted;
  }, [products, query, category, budget, sort]);

  const hasFilters = query || category !== "all" || budget !== "any";

  return (
    <div>
      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="min-w-0 flex-1 sm:min-w-56">
          <label htmlFor="product-search" className="label">
            Search reviews
          </label>
          <div className="relative">
            <Search
              size={16}
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />
            <input
              id="product-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try “mouse” or a brand name"
              className="input pl-9"
            />
          </div>
        </div>
        <div>
          <label htmlFor="product-category" className="label">
            Category
          </label>
          <select
            id="product-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input"
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="product-budget" className="label">
            Budget
          </label>
          <select
            id="product-budget"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="input"
          >
            {BUDGETS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="product-sort" className="label">
            Sort by
          </label>
          <select
            id="product-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="input"
          >
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="muted mt-4 text-sm" role="status">
        {results.length} {results.length === 1 ? "review" : "reviews"}
        {hasFilters ? " match your filters" : ""}
      </p>

      {results.length === 0 ? (
        <div className="card mt-4 p-8 text-center">
          <p className="font-display text-lg font-semibold">Nothing matches that combination</p>
          <p className="muted mt-1 text-sm">Try a wider budget or a different category.</p>
          <button
            type="button"
            className="btn-ghost mt-4"
            onClick={() => {
              setQuery("");
              setCategory("all");
              setBudget("any");
            }}
          >
            <X size={15} aria-hidden /> Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
