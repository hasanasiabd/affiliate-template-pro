import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronRight, X } from "lucide-react";
import { getCategories, getProducts, getSite } from "@/lib/catalog";
import { parsePrice, toCardProduct } from "@/components/public/map-product";
import ProductVisual from "@/components/public/ProductVisual";
import ProductCard from "@/components/public/ProductCard";
import Stars from "@/components/public/Stars";
import AffiliateCta from "@/components/public/AffiliateCta";
import FaqList from "@/components/public/FaqList";
import JsonLd from "@/components/public/JsonLd";
import ViewTracker from "@/components/public/ViewTracker";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const products = await getProducts();
  const product = products.find((p) => p.slug === slug);
  if (!product) return { title: "Review not found" };
  return {
    title: `${product.title} review`,
    description: `${product.tagline} Rated ${product.rating.toFixed(1)}/5. ${product.quickVerdict}`,
    openGraph: {
      type: "article",
      title: `${product.title} review`,
      description: product.tagline,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [site, products, categories] = await Promise.all([
    getSite(),
    getProducts(),
    getCategories(),
  ]);
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();

  const card = toCardProduct(product, site, categories);
  const related = products
    .filter((p) => p.slug !== slug && p.category === product.category)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 3);
  const fallbackRelated =
    related.length > 0
      ? related
      : products.filter((p) => p.slug !== slug).sort((a, b) => b.rating - a.rating).slice(0, 3);
  const base = site.siteUrl.replace(/\/$/, "");
  const price = parsePrice(product.price);

  return (
    <article className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6 md:pb-8">
      <ViewTracker slug={product.slug} />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.title,
            brand: { "@type": "Brand", name: product.brand },
            description: product.tagline,
            category: card.categoryName,
            ...(price > 0
              ? {
                  offers: {
                    "@type": "Offer",
                    price: price.toFixed(2),
                    priceCurrency: "USD",
                    availability: "https://schema.org/InStock",
                    url: card.demo ? `${base}/products/${product.slug}` : card.href,
                  },
                }
              : {}),
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: product.rating.toFixed(1),
              bestRating: "5",
              ratingCount: "1",
            },
            review: {
              "@type": "Review",
              author: { "@type": "Person", name: site.author.name },
              reviewRating: {
                "@type": "Rating",
                ratingValue: product.rating.toFixed(1),
                bestRating: "5",
              },
              reviewBody: product.quickVerdict,
            },
          },
          ...(product.faqs.length
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: product.faqs.map((f) => ({
                    "@type": "Question",
                    name: f.q,
                    acceptedAnswer: { "@type": "Answer", text: f.a },
                  })),
                },
              ]
            : []),
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
              { "@type": "ListItem", position: 2, name: "Reviews", item: `${base}/products` },
              {
                "@type": "ListItem",
                position: 3,
                name: product.title,
                item: `${base}/products/${product.slug}`,
              },
            ],
          },
        ]}
      />

      <nav aria-label="Breadcrumb" className="muted flex flex-wrap items-center gap-1 text-sm">
        <Link href="/" className="hover:text-[var(--brand)]">Home</Link>
        <ChevronRight size={14} aria-hidden />
        <Link href="/products" className="hover:text-[var(--brand)]">Reviews</Link>
        <ChevronRight size={14} aria-hidden />
        <span aria-current="page" className="font-medium text-[var(--ink)]">{product.title}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div className="card overflow-hidden self-start">
          <ProductVisual
            image={product.image}
            imageAlt={product.imageAlt}
            hue={product.hue}
            category={product.category}
            brand={product.brand}
            title={product.title}
            large
          />
        </div>

        <div>
          <p className="muted text-sm font-medium">
            {card.categoryName}
            {product.badge ? <span className="brand font-semibold"> · {product.badge}</span> : null}
          </p>
          <h1 className="font-display mt-2 text-4xl font-bold leading-tight">{product.title}</h1>
          <p className="muted mt-3 text-lg leading-relaxed">{product.tagline}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <Stars rating={product.rating} size={18} />
            <span className="text-2xl font-bold">{product.price}</span>
            {product.priceUpdatedDate ? (
              <span className="muted text-sm">{product.priceUpdatedDate}</span>
            ) : null}
          </div>

          <section aria-label="Quick verdict" className="mt-6 rounded-2xl border-l-4 border-[var(--brand)] bg-[var(--card)] p-5">
            <h2 className="font-display text-lg font-semibold">The short answer</h2>
            <p className="mt-2 leading-relaxed">{product.quickVerdict}</p>
          </section>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <AffiliateCta href={card.href} slug={product.slug} demo={card.demo} label="Check price" />
            <Link href="/compare" className="btn-ghost">Compare alternatives</Link>
          </div>
          <p className="muted mt-3 text-xs leading-relaxed">
            {card.demo
              ? "This is a demo listing — the buy button becomes a real retailer link once the site owner adds one in the admin panel."
              : "Affiliate link: we may earn a commission if you buy, at no extra cost to you. Prices change — confirm on the retailer's page."}
          </p>
        </div>
      </div>

      {/* Buy / skip */}
      <section className="mt-12 grid gap-5 md:grid-cols-2" aria-label="Who should buy or skip">
        <div className="card p-6">
          <h2 className="font-display text-xl font-semibold">Buy it if…</h2>
          <ul className="mt-4 space-y-2.5">
            {product.buyIf.map((item) => (
              <li key={item} className="flex gap-2 leading-relaxed">
                <Check size={18} aria-hidden className="brand mt-0.5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-6">
          <h2 className="font-display text-xl font-semibold">Skip it if…</h2>
          <ul className="mt-4 space-y-2.5">
            {product.skipIf.map((item) => (
              <li key={item} className="flex gap-2 leading-relaxed">
                <X size={18} aria-hidden className="mt-0.5 shrink-0 text-red-700 dark:text-red-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {product.testingSummary ? (
        <section className="mt-12 max-w-3xl">
          <h2 className="font-display text-2xl font-bold">How we tested it</h2>
          <p className="muted mt-3 leading-relaxed">{product.testingSummary}</p>
        </section>
      ) : null}

      {/* Pros / cons */}
      <section className="mt-12 grid gap-10 md:grid-cols-2" aria-label="Pros and cons">
        <div>
          <h2 className="font-display text-2xl font-bold">What we liked</h2>
          <ul className="mt-4 space-y-2.5">
            {product.pros.map((pro) => (
              <li key={pro} className="flex gap-2 leading-relaxed">
                <Check size={18} aria-hidden className="brand mt-0.5 shrink-0" />
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-display text-2xl font-bold">What we did not</h2>
          <ul className="mt-4 space-y-2.5">
            {product.cons.map((con) => (
              <li key={con} className="flex gap-2 leading-relaxed">
                <X size={18} aria-hidden className="mt-0.5 shrink-0 text-red-700 dark:text-red-400" />
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Full review */}
      {product.review.length > 0 ? (
        <section className="mt-12 max-w-3xl">
          <h2 className="font-display text-2xl font-bold">The full review</h2>
          {product.review.map((paragraph, i) => (
            <p key={i} className="mt-4 leading-[1.8]">
              {paragraph}
            </p>
          ))}
          <p className="muted mt-6 text-sm">
            Reviewed by {site.author.name}, {site.author.role}.
          </p>
        </section>
      ) : null}

      {/* Specs */}
      {product.specs.length > 0 ? (
        <section className="mt-12 max-w-3xl">
          <h2 className="font-display text-2xl font-bold">Specifications</h2>
          <div className="card mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">{product.title} specifications</caption>
              <tbody>
                {product.specs.map((spec) => (
                  <tr key={spec.label} className="border-b border-[var(--line)] last:border-0">
                    <th scope="row" className="muted w-40 p-4 align-top font-semibold">
                      {spec.label}
                    </th>
                    <td className="p-4 align-top">
                      <span className="font-medium">{spec.value}</span>
                      {spec.benefit ? <span className="muted block mt-0.5">{spec.benefit}</span> : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* Alternatives */}
      {product.alternatives.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">Worth considering instead</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {product.alternatives.map((alt) => {
              const altDemo = !alt.url || alt.url.startsWith("#");
              return (
                <div key={alt.name} className="card p-5">
                  <h3 className="font-display text-lg font-semibold">{alt.name}</h3>
                  <p className="muted mt-1 text-sm">{alt.bestFor}</p>
                  <p className="mt-3 font-bold">{alt.priceRange}</p>
                  <div className="mt-3">
                    {altDemo ? (
                      <span className="muted inline-flex cursor-not-allowed items-center rounded-[10px] border border-dashed border-[var(--line)] px-3.5 py-2 text-sm font-semibold">
                        Demo link
                      </span>
                    ) : (
                      <a
                        href={alt.url}
                        target="_blank"
                        rel="sponsored nofollow noopener"
                        className="btn px-3.5 py-2 text-sm"
                      >
                        Check price
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* FAQ */}
      {product.faqs.length > 0 ? (
        <section className="mt-12 max-w-3xl">
          <h2 className="font-display text-2xl font-bold">Common questions</h2>
          <div className="mt-5">
            <FaqList faqs={product.faqs} />
          </div>
        </section>
      ) : null}

      {/* Related */}
      {fallbackRelated.length > 0 ? (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold">Keep comparing</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {fallbackRelated.map((p) => (
              <ProductCard key={p.slug} product={toCardProduct(p, site, categories)} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Sticky mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line)] bg-[var(--card)] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{product.title}</p>
            <p className="text-base font-bold">
              {product.price} <span className="muted text-xs font-normal">· {product.rating.toFixed(1)}/5</span>
            </p>
          </div>
          <AffiliateCta href={card.href} slug={product.slug} demo={card.demo} className="shrink-0" />
        </div>
      </div>
    </article>
  );
}
