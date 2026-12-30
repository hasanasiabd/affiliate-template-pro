import type { Metadata } from "next";
import Link from "next/link";
import { getSite } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms of use",
  description:
    "The terms for using this review site: content ownership, price accuracy, affiliate links and liability.",
};

export default async function TermsPage() {
  const site = await getSite();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-bold">Terms of use</h1>
      <p className="mt-5 text-lg leading-relaxed">
        By using {site.siteName}, you agree to these terms. They are written plainly, because
        terms nobody reads protect nobody.
      </p>

      <h2 className="font-display mt-10 text-2xl font-bold">Reviews are opinions</h2>
      <p className="mt-3 leading-[1.8]">
        Reviews, ratings and guides on this site reflect our own testing and judgement at the
        time of writing. Products change, firmware updates, and your needs differ from ours —
        treat a verdict as informed advice, not a guarantee that a product will suit you.
      </p>

      <h2 className="font-display mt-10 text-2xl font-bold">Prices and availability</h2>
      <p className="mt-3 leading-[1.8]">
        Prices are checked regularly and dated on each review, but retailers change prices and
        stock without notice. The price on the retailer&apos;s page at the moment you buy is the
        only price that counts. We are not the seller of any product linked from this site, and
        purchases are governed by the retailer&apos;s terms.
      </p>

      <h2 className="font-display mt-10 text-2xl font-bold">Affiliate links</h2>
      <p className="mt-3 leading-[1.8]">
        Some links earn us a commission if you buy, at no extra cost to you. The full
        explanation is in our{" "}
        <Link href="/affiliate-disclosure" className="brand underline underline-offset-2">
          affiliate disclosure
        </Link>
        .
      </p>

      <h2 className="font-display mt-10 text-2xl font-bold">Content</h2>
      <p className="mt-3 leading-[1.8]">
        The text and original visuals on this site belong to {site.siteName}. You may quote
        short excerpts with a link back. Republishing full reviews or guides without permission
        is not allowed. Product names and brands belong to their respective owners; mentioning
        them does not imply endorsement by those brands.
      </p>

      <h2 className="font-display mt-10 text-2xl font-bold">AI assistant</h2>
      <p className="mt-3 leading-[1.8]">
        The chat assistant is an AI. It can be wrong about prices, features and availability, and
        its suggestions do not replace reading the full review. Promoted links in chat are
        marked. Do not rely on the assistant for medical, legal or financial decisions.
      </p>

      <h2 className="font-display mt-10 text-2xl font-bold">Liability</h2>
      <p className="mt-3 leading-[1.8]">
        We work to keep information accurate, but we cannot promise the site is error-free or
        always available. To the extent the law allows, {site.siteName} is not liable for losses
        arising from purchases made through links on this site — those transactions are between
        you and the retailer.
      </p>

      <h2 className="font-display mt-10 text-2xl font-bold">Changes</h2>
      <p className="mt-3 leading-[1.8]">
        These terms may be updated as the site grows. The version on this page is the current
        one. Questions: <Link href="/contact" className="brand underline underline-offset-2">contact us</Link>.
      </p>
    </div>
  );
}
