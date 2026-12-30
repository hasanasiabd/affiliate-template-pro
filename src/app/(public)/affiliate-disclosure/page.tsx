import type { Metadata } from "next";
import Link from "next/link";
import { getSite } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Affiliate disclosure",
  description:
    "How this site earns money, what affiliate links are, and why commissions never change our verdicts.",
};

export default async function AffiliateDisclosurePage() {
  const site = await getSite();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-bold">Affiliate disclosure</h1>
      <p className="mt-5 text-lg leading-relaxed">{site.disclosure}</p>

      <h2 className="font-display mt-10 text-2xl font-bold">What an affiliate link is</h2>
      <p className="mt-3 leading-[1.8]">
        Some links on {site.siteName} — mainly the “Check price” buttons in reviews and guides —
        are affiliate links. They carry a small code that tells the retailer you arrived from
        this site. If you buy something after clicking, the retailer may pay us a commission.
      </p>
      <p className="mt-3 leading-[1.8]">
        The price you pay is exactly the same whether you use our link or go to the retailer
        directly. The commission comes out of the retailer&apos;s margin, not your pocket.
      </p>

      <h2 className="font-display mt-10 text-2xl font-bold">What commissions do not buy</h2>
      <ul className="mt-3 list-disc space-y-2 pl-6 leading-[1.8]">
        <li>A better rating or a softer verdict. Scores come from our testing, full stop.</li>
        <li>A place in a guide. Products appear because they earned it, not because they pay.</li>
        <li>Silence about downsides. Every review lists cons and who should skip the product.</li>
      </ul>
      <p className="mt-3 leading-[1.8]">
        If a brand ever pays for placement or sends a product for review, that relationship is
        labelled on the page where it appears — never hidden in fine print.
      </p>

      <h2 className="font-display mt-10 text-2xl font-bold">The AI assistant</h2>
      <p className="mt-3 leading-[1.8]">
        Our chat assistant may recommend products from this site, and those recommendations can
        include affiliate or promoted links. Promoted links are marked as such in the chat, so
        you always know when a suggestion could earn us money.
      </p>

      <h2 className="font-display mt-10 text-2xl font-bold">Prices and availability</h2>
      <p className="mt-3 leading-[1.8]">
        Prices shown in reviews are checked regularly and dated, but retailers change them
        without notice. Always confirm the current price and availability on the retailer&apos;s
        page before buying.
      </p>

      <p className="muted mt-10 leading-relaxed">
        Questions about how we earn money? <Link href="/contact" className="brand underline underline-offset-2">Ask us directly</Link> —
        we would rather explain than have you wonder.
      </p>
    </div>
  );
}
