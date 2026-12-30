import type { Metadata } from "next";
import Link from "next/link";
import { getPosts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buying guides",
  description:
    "Plain-language guides that help you decide what to buy first, what to skip, and where the money actually makes a difference.",
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default async function BlogPage() {
  const posts = [...(await getPosts())].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const [featured, ...rest] = posts;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-bold">Buying guides</h1>
      <p className="muted mt-3 max-w-2xl text-lg leading-relaxed">
        Read one of these before you buy anything. Each guide ends with the short list of gear it
        actually recommends — and what to skip.
      </p>

      {featured ? (
        <article className="card lift mt-10 p-6 sm:p-8">
          <p className="muted text-sm">
            {featured.category} · {featured.readTime} · {formatDate(featured.publishedAt)}
          </p>
          <h2 className="font-display mt-3 max-w-3xl text-3xl font-bold leading-tight">
            <Link href={`/blog/${featured.slug}`} className="hover:text-[var(--brand)]">
              {featured.title}
            </Link>
          </h2>
          <p className="muted mt-3 max-w-3xl leading-relaxed">{featured.excerpt}</p>
          <Link
            href={`/blog/${featured.slug}`}
            className="mt-5 inline-block font-semibold text-[var(--brand)] underline-offset-2 hover:underline"
          >
            Read the guide
          </Link>
        </article>
      ) : (
        <p className="muted mt-10">No guides published yet.</p>
      )}

      {rest.length > 0 ? (
        <div className="mt-4 divide-y divide-[var(--line)] border-b border-[var(--line)]">
          {rest.map((post) => (
            <article key={post.slug} className="grid gap-2 py-6 sm:grid-cols-[1fr_auto] sm:items-baseline">
              <div>
                <h2 className="font-display text-2xl font-semibold leading-snug">
                  <Link href={`/blog/${post.slug}`} className="hover:text-[var(--brand)]">
                    {post.title}
                  </Link>
                </h2>
                <p className="muted mt-1 max-w-2xl leading-relaxed">{post.excerpt}</p>
              </div>
              <p className="muted whitespace-nowrap text-sm">
                {post.category} · {post.readTime}
                <span className="block sm:text-right">{formatDate(post.publishedAt)}</span>
              </p>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}
