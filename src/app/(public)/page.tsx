import Link from "next/link";
import { ArrowRight, FlaskConical } from "lucide-react";
import { getCategories, getFaqs, getPosts, getProducts, getSite } from "@/lib/catalog";
import { toCardProduct } from "@/components/public/map-product";
import ProductExplorer from "@/components/public/ProductExplorer";
import ProductVisual from "@/components/public/ProductVisual";
import Stars from "@/components/public/Stars";
import AffiliateCta from "@/components/public/AffiliateCta";
import FaqList from "@/components/public/FaqList";
import NewsletterForm from "@/components/public/NewsletterForm";
import JsonLd from "@/components/public/JsonLd";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [site, products, categories, posts, faqs] = await Promise.all([
    getSite(),
    getProducts(),
    getCategories(),
    getPosts(),
    getFaqs(),
  ]);

  const cards = products.map((p) => toCardProduct(p, site, categories));
  const editorsChoice = products
    .filter((p) => p.badge)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4);
  const heroPick = editorsChoice[0] ?? [...products].sort((a, b) => b.rating - a.rating)[0];
  const avgRating = products.length
    ? (products.reduce((sum, p) => sum + p.rating, 0) / products.length).toFixed(1)
    : "—";
  const guides = [...posts]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 3);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: site.siteName,
          description: site.description,
          url: site.siteUrl || undefined,
        }}
      />

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-14 pt-12 sm:px-6 lg:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rise">
            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl">
              {site.tagline}
            </h1>
            <p className="muted mt-5 max-w-xl text-lg leading-relaxed">{site.description}</p>
            <p className="muted mt-3 max-w-xl leading-relaxed">
              Every review says who should buy, who should skip, and what annoyed us — before you
              spend anything.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="#top-picks" className="btn">
                See the top picks <ArrowRight size={16} aria-hidden />
              </Link>
              <Link href="/about" className="btn-ghost">
                <FlaskConical size={16} aria-hidden /> How we test
              </Link>
            </div>
            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-[var(--line)] pt-6">
              <div>
                <dt className="muted text-sm">Products reviewed</dt>
                <dd className="font-display text-2xl font-bold">{products.length}</dd>
              </div>
              <div>
                <dt className="muted text-sm">Categories</dt>
                <dd className="font-display text-2xl font-bold">{categories.length}</dd>
              </div>
              <div>
                <dt className="muted text-sm">Buying guides</dt>
                <dd className="font-display text-2xl font-bold">{posts.length}</dd>
              </div>
              <div>
                <dt className="muted text-sm">Average score</dt>
                <dd className="font-display text-2xl font-bold">{avgRating} / 5</dd>
              </div>
            </dl>
          </div>

          {heroPick ? (
            <article className="card rise overflow-hidden" style={{ animationDelay: "80ms" }}>
              <Link href={`/products/${heroPick.slug}`} aria-label={`Read the ${heroPick.title} review`}>
                <ProductVisual
                  image={heroPick.image}
                  imageAlt={heroPick.imageAlt}
                  hue={heroPick.hue}
                  category={heroPick.category}
                  brand={heroPick.brand}
                  title={heroPick.title}
                  large
                />
              </Link>
              <div className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="brand text-sm font-semibold">{heroPick.badge ?? "Top rated"}</span>
                  <Stars rating={heroPick.rating} />
                </div>
                <h2 className="font-display mt-2 text-2xl font-semibold leading-snug">
                  <Link href={`/products/${heroPick.slug}`} className="hover:text-[var(--brand)]">
                    {heroPick.title}
                  </Link>
                </h2>
                <p className="muted mt-2 leading-relaxed">{heroPick.tagline}</p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <span className="text-xl font-bold">{heroPick.price}</span>
                  <AffiliateCta
                    href={toCardProduct(heroPick, site, categories).href}
                    slug={heroPick.slug}
                    demo={toCardProduct(heroPick, site, categories).demo}
                  />
                  <Link href={`/products/${heroPick.slug}`} className="font-medium text-[var(--brand)] underline-offset-2 hover:underline">
                    Read the review
                  </Link>
                </div>
              </div>
            </article>
          ) : null}
        </div>
      </section>

      {/* Editor's choice — numbered editorial rows, not another card grid */}
      {editorsChoice.length > 0 ? (
        <section className="border-y border-[var(--line)] bg-[var(--card)]">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-display text-3xl font-bold">Editor&apos;s choice</h2>
              <Link href="/compare" className="font-medium text-[var(--brand)] underline-offset-2 hover:underline">
                Compare them side by side
              </Link>
            </div>
            <ol className="mt-6 divide-y divide-[var(--line)]">
              {editorsChoice.map((p, i) => {
                const card = toCardProduct(p, site, categories);
                return (
                  <li key={p.slug} className="grid items-center gap-4 py-5 sm:grid-cols-[3rem_1fr_auto]">
                    <span className="font-display text-3xl font-bold text-[var(--brand)]" aria-hidden>
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-semibold leading-snug">
                        <Link href={`/products/${p.slug}`} className="hover:text-[var(--brand)]">
                          {p.title}
                        </Link>
                      </h3>
                      <p className="muted mt-1 max-w-2xl text-sm leading-relaxed">{p.tagline}</p>
                      <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                        <Stars rating={p.rating} />
                        <span className="muted">{card.categoryName}</span>
                        {p.badge ? <span className="brand font-semibold">{p.badge}</span> : null}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                      <span className="text-lg font-bold">{p.price}</span>
                      <AffiliateCta href={card.href} slug={p.slug} demo={card.demo} className="px-3.5 py-2 text-sm" />
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      ) : null}

      {/* All products with filters */}
      <section id="top-picks" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-14 sm:px-6">
        <h2 className="font-display text-3xl font-bold">Top picks, by budget and category</h2>
        <p className="muted mt-2 max-w-2xl leading-relaxed">
          Filter by what you can spend. Prices are checked regularly, but retailers change them —
          confirm before you buy.
        </p>
        <div className="mt-6">
          <ProductExplorer products={cards} categories={categories} />
        </div>
      </section>

      {/* Guides preview */}
      {guides.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-3xl font-bold">Guides worth reading first</h2>
            <Link href="/blog" className="font-medium text-[var(--brand)] underline-offset-2 hover:underline">
              All guides
            </Link>
          </div>
          <div className="mt-6 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {guides.map((post) => (
              <article key={post.slug} className="grid gap-2 py-5 sm:grid-cols-[1fr_auto] sm:items-baseline">
                <div>
                  <h3 className="font-display text-xl font-semibold leading-snug">
                    <Link href={`/blog/${post.slug}`} className="hover:text-[var(--brand)]">
                      {post.title}
                    </Link>
                  </h3>
                  <p className="muted mt-1 max-w-2xl text-sm leading-relaxed">{post.excerpt}</p>
                </div>
                <p className="muted whitespace-nowrap text-sm">
                  {post.category} · {post.readTime}
                </p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {/* FAQ */}
      {faqs.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
          <h2 className="font-display text-3xl font-bold">Questions readers ask</h2>
          <div className="mt-6">
            <FaqList faqs={faqs} />
          </div>
        </section>
      ) : null}

      {/* Newsletter */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="card grid gap-6 p-6 sm:p-8 md:grid-cols-2 md:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold">One email when a price drops</h2>
            <p className="muted mt-2 leading-relaxed">
              No daily noise. We write when a product we recommend gets cheaper, or when a review
              changes our mind about something.
            </p>
          </div>
          <NewsletterForm />
        </div>
      </section>
    </>
  );
}
