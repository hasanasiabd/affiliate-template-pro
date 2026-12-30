import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, getPosts, getProducts, getSite } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About & how we test",
  description:
    "Who writes these reviews, how products are tested, and the promise behind every verdict on this site.",
};

export default async function AboutPage() {
  const [site, products, categories, posts] = await Promise.all([
    getSite(),
    getProducts(),
    getCategories(),
    getPosts(),
  ]);
  const initials = site.author.name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="max-w-3xl">
        <h1 className="font-display text-4xl font-bold">About {site.siteName}</h1>
        <p className="muted mt-4 text-lg leading-relaxed">{site.description}</p>
        <p className="mt-4 leading-[1.8]">
          We cover {site.niche.toLowerCase()} for people who would rather read one honest page
          than forty retailer listings. So far that means {products.length} reviewed products
          across {categories.length} categories and {posts.length} buying guides — each one
          written to answer a simple question: is this worth your money, and if not, what is?
        </p>
      </div>

      <section className="card mt-10 flex max-w-3xl flex-col gap-5 p-6 sm:flex-row sm:items-start sm:p-8" aria-label="About the author">
        <div
          aria-hidden
          className="font-display flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-2xl font-bold text-[var(--brand-ink)]"
        >
          {initials}
        </div>
        <div>
          <h2 className="font-display text-2xl font-semibold">{site.author.name}</h2>
          <p className="brand mt-0.5 text-sm font-semibold">{site.author.role}</p>
          <p className="muted mt-3 leading-relaxed">{site.author.bio}</p>
        </div>
      </section>

      <section className="mt-14 max-w-3xl">
        <h2 className="font-display text-3xl font-bold">Our testing promise</h2>
        <div className="mt-6 space-y-6">
          {[
            {
              title: "Used, not just unboxed",
              body: "A product earns a verdict only after real daily use. First impressions are cheap; the annoyance that shows up on day nine is what you actually live with, so that is what we write about.",
            },
            {
              title: "Every review names who should skip it",
              body: "If a review cannot tell you who a product is wrong for, it is an advertisement. Each of ours has a plain “skip it if” list next to the reasons to buy.",
            },
            {
              title: "Scores are ours, and explained",
              body: "Ratings reflect our own testing, not retailer averages or brand marketing. The verdict at the top of each review explains the score in plain words.",
            },
            {
              title: "Commissions never change a verdict",
              body: "Some links earn us a commission when you buy — at no extra cost to you. That income keeps the site running, but it does not buy a better score, and products we dislike stay disliked. Read the full disclosure for how this works.",
            },
            {
              title: "Prices are dated, corrections are welcome",
              body: "Retailer prices move. Each review shows when its price was last checked, and if you spot something wrong, tell us — corrections make the next reader's decision better.",
            },
          ].map((item) => (
            <div key={item.title} className="border-l-2 border-[var(--brand)] pl-5">
              <h3 className="font-display text-xl font-semibold">{item.title}</h3>
              <p className="muted mt-1.5 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/products" className="btn">Browse the reviews</Link>
          <Link href="/affiliate-disclosure" className="btn-ghost">How we make money</Link>
          <Link href="/contact" className="btn-ghost">Contact us</Link>
        </div>
      </section>
    </div>
  );
}
