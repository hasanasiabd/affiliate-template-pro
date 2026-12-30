import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, ChevronRight, Lightbulb } from "lucide-react";
import { getCategories, getPosts, getProducts, getSite } from "@/lib/catalog";
import { toCardProduct } from "@/components/public/map-product";
import ProductCard from "@/components/public/ProductCard";
import JsonLd from "@/components/public/JsonLd";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = (await getPosts()).find((p) => p.slug === slug);
  if (!post) return { title: "Guide not found" };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { type: "article", title: post.title, description: post.excerpt },
  };
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [site, posts, products, categories] = await Promise.all([
    getSite(),
    getPosts(),
    getProducts(),
    getCategories(),
  ]);
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  const base = site.siteUrl.replace(/\/$/, "");
  const recommendedSlugs = [
    ...new Set(
      post.sections.map((s) => s.recommendedProductSlug).filter((s): s is string => Boolean(s)),
    ),
  ];
  const featured = recommendedSlugs
    .map((s) => products.find((p) => p.slug === s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <article className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description: post.excerpt,
            datePublished: post.publishedAt,
            dateModified: post.updatedAt || post.publishedAt,
            author: { "@type": "Person", name: site.author.name },
            publisher: { "@type": "Organization", name: site.siteName },
            mainEntityOfPage: `${base}/blog/${post.slug}`,
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
              { "@type": "ListItem", position: 2, name: "Guides", item: `${base}/blog` },
              {
                "@type": "ListItem",
                position: 3,
                name: post.title,
                item: `${base}/blog/${post.slug}`,
              },
            ],
          },
        ]}
      />

      <nav aria-label="Breadcrumb" className="muted flex flex-wrap items-center gap-1 text-sm">
        <Link href="/" className="hover:text-[var(--brand)]">Home</Link>
        <ChevronRight size={14} aria-hidden />
        <Link href="/blog" className="hover:text-[var(--brand)]">Guides</Link>
        <ChevronRight size={14} aria-hidden />
        <span aria-current="page" className="font-medium text-[var(--ink)]">{post.category}</span>
      </nav>

      <header className="mt-8 max-w-3xl">
        <p className="muted text-sm">
          {post.category} · {post.readTime}
        </p>
        <h1 className="font-display mt-3 text-4xl font-bold leading-tight">{post.title}</h1>
        <p className="muted mt-4 text-lg leading-relaxed">{post.excerpt}</p>
        <p className="muted mt-5 border-t border-[var(--line)] pt-4 text-sm">
          By {site.author.name}, {site.author.role} · Published {formatDate(post.publishedAt)}
          {post.updatedAt && post.updatedAt !== post.publishedAt
            ? ` · Updated ${formatDate(post.updatedAt)}`
            : ""}
        </p>
      </header>

      {post.keyTakeaways.length > 0 ? (
        <section
          aria-label="Key takeaways"
          className="mt-8 max-w-3xl rounded-2xl border-l-4 border-[var(--brand)] bg-[var(--card)] p-6"
        >
          <h2 className="font-display flex items-center gap-2 text-xl font-semibold">
            <Lightbulb size={20} aria-hidden className="brand" /> If you only read one part
          </h2>
          <ul className="mt-3 space-y-2">
            {post.keyTakeaways.map((takeaway) => (
              <li key={takeaway} className="flex gap-2 leading-relaxed">
                <span aria-hidden className="brand font-bold">—</span>
                <span>{takeaway}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-10 max-w-3xl">
        {post.sections.map((section) => {
          const recommended = section.recommendedProductSlug
            ? products.find((p) => p.slug === section.recommendedProductSlug)
            : undefined;
          return (
            <section key={section.heading} className="mt-10 first:mt-0">
              <h2 className="font-display text-2xl font-bold">{section.heading}</h2>
              {section.content.split(/\n{2,}/).map((paragraph, i) => (
                <p key={i} className="mt-4 leading-[1.8]">
                  {paragraph}
                </p>
              ))}
              {recommended ? (
                <p className="mt-5">
                  <Link
                    href={`/products/${recommended.slug}`}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--brand)] px-4 py-2 text-sm font-semibold text-[var(--brand)] hover:bg-[var(--brand)] hover:text-[var(--brand-ink)]"
                  >
                    <BadgeCheck size={16} aria-hidden />
                    Our pick here: {recommended.title} · {recommended.price}
                  </Link>
                </p>
              ) : null}
            </section>
          );
        })}
      </div>

      {featured.length > 0 ? (
        <section className="mt-16">
          <h2 className="font-display text-2xl font-bold">Gear mentioned in this guide</h2>
          <p className="muted mt-2 text-sm">
            Affiliate links may earn us a commission at no extra cost to you.{" "}
            <Link href="/affiliate-disclosure" className="brand underline underline-offset-2">
              Disclosure
            </Link>
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <ProductCard key={p.slug} product={toCardProduct(p, site, categories)} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
