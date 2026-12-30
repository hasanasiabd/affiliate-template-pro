"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import ProductVisual from "./ProductVisual";
import Stars from "./Stars";
import AffiliateCta from "./AffiliateCta";
import type { CardProduct } from "./ProductCard";

export interface CompareProduct extends CardProduct {
  quickVerdict: string;
  pros: string[];
  cons: string[];
}

const MAX = 3;

export default function CompareTool({ products }: { products: CompareProduct[] }) {
  const [selected, setSelected] = useState<string[]>(() =>
    [...products].sort((a, b) => b.rating - a.rating).slice(0, MAX).map((p) => p.slug),
  );

  const chosen = useMemo(
    () => selected.map((slug) => products.find((p) => p.slug === slug)).filter((p): p is CompareProduct => Boolean(p)),
    [selected, products],
  );

  function toggle(slug: string) {
    setSelected((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : prev.length >= MAX ? prev : [...prev, slug],
    );
  }

  const rows: { label: string; render: (p: CompareProduct) => React.ReactNode }[] = [
    { label: "Price", render: (p) => <span className="text-lg font-bold">{p.price}</span> },
    { label: "Our rating", render: (p) => <Stars rating={p.rating} /> },
    { label: "Category", render: (p) => p.categoryName },
    { label: "Verdict", render: (p) => <p className="leading-relaxed">{p.quickVerdict}</p> },
    {
      label: "Pros",
      render: (p) => (
        <ul className="space-y-1.5">
          {p.pros.map((pro) => (
            <li key={pro} className="flex gap-1.5">
              <Check size={15} aria-hidden className="brand mt-0.5 shrink-0" />
              <span>{pro}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      label: "Cons",
      render: (p) => (
        <ul className="space-y-1.5">
          {p.cons.map((con) => (
            <li key={con} className="flex gap-1.5">
              <X size={15} aria-hidden className="mt-0.5 shrink-0 text-red-700 dark:text-red-400" />
              <span>{con}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      label: "Buy",
      render: (p) => <AffiliateCta href={p.href} slug={p.slug} demo={p.demo} className="px-3.5 py-2 text-sm" />,
    },
  ];

  return (
    <div>
      <fieldset>
        <legend className="label">Pick up to {MAX} products to compare ({selected.length} selected)</legend>
        <div className="flex flex-wrap gap-2">
          {products.map((p) => {
            const active = selected.includes(p.slug);
            const disabled = !active && selected.length >= MAX;
            return (
              <button
                key={p.slug}
                type="button"
                aria-pressed={active}
                disabled={disabled}
                onClick={() => toggle(p.slug)}
                className={`rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-ink)]"
                    : "border-[var(--line)] bg-[var(--card)] hover:border-[var(--brand)]"
                } ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
              >
                {p.title}
              </button>
            );
          })}
        </div>
      </fieldset>

      {chosen.length === 0 ? (
        <div className="card mt-6 p-8 text-center">
          <p className="font-display text-lg font-semibold">Select at least one product above</p>
          <p className="muted mt-1 text-sm">Two or three side by side is where the differences show up.</p>
        </div>
      ) : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
            <caption className="sr-only">Side-by-side product comparison</caption>
            <thead>
              <tr className="border-b border-[var(--line)]">
                <th scope="col" className="muted w-28 p-4 align-bottom font-medium">
                  <span className="sr-only">Feature</span>
                </th>
                {chosen.map((p) => (
                  <th key={p.slug} scope="col" className="min-w-52 p-4 align-top">
                    <div className="overflow-hidden rounded-xl">
                      <ProductVisual image={p.image} imageAlt={p.imageAlt} hue={p.hue} category={p.category} brand={p.brand} title={p.title} />
                    </div>
                    <Link href={`/products/${p.slug}`} className="font-display mt-3 block text-base font-semibold leading-snug hover:text-[var(--brand)]">
                      {p.title}
                    </Link>
                    {p.badge ? <span className="brand mt-1 block text-xs font-semibold">{p.badge}</span> : null}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-[var(--line)] last:border-0">
                  <th scope="row" className="muted p-4 align-top font-semibold">
                    {row.label}
                  </th>
                  {chosen.map((p) => (
                    <td key={p.slug} className="p-4 align-top">
                      {row.render(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
