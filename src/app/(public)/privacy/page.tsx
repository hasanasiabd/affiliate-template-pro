import type { Metadata } from "next";
import Link from "next/link";
import { getSite, getTracking } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "What data this site collects, how newsletter emails and contact messages are encrypted, and what is never stored.",
};

export default async function PrivacyPage() {
  const [site, tracking] = await Promise.all([getSite(), getTracking()]);
  const analytics: string[] = [];
  if (tracking.ga4Id) analytics.push("Google Analytics");
  if (tracking.metaPixelId) analytics.push("Meta Pixel");
  if (tracking.clarityId) analytics.push("Microsoft Clarity");

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-bold">Privacy policy</h1>
      <p className="mt-5 text-lg leading-relaxed">
        {site.siteName} collects as little about you as possible. This page explains, in plain
        words, what is stored and what is not.
      </p>

      <h2 className="font-display mt-10 text-2xl font-bold">Newsletter emails</h2>
      <p className="mt-3 leading-[1.8]">
        If you join the newsletter, your email address is stored <strong>encrypted</strong> — it
        is never kept as a plain-text list, never sold, and never shared with advertisers. We use
        it only to send the newsletter you asked for. You can unsubscribe at any time, and
        unsubscribing removes your address from the list.
      </p>

      <h2 className="font-display mt-10 text-2xl font-bold">Contact messages</h2>
      <p className="mt-3 leading-[1.8]">
        Messages sent through the contact form are stored encrypted in our admin inbox and used
        only to read and reply to you. We do not add contact-form addresses to the newsletter.
      </p>

      <h2 className="font-display mt-10 text-2xl font-bold">Chat assistant</h2>
      <p className="mt-3 leading-[1.8]">
        In this version of the site, <strong>chat conversations are not stored</strong>. Your
        messages are sent to the AI provider configured by the site owner so the assistant can
        reply, and they are not saved in our database or files afterwards. Please still avoid
        sharing sensitive personal information in chat, as with any AI service.
      </p>

      <h2 className="font-display mt-10 text-2xl font-bold">Anonymous usage counts</h2>
      <p className="mt-3 leading-[1.8]">
        We count product page views and “Check price” clicks in aggregate so we know which
        reviews help readers. These counters record the product, not who you are.
      </p>

      <h2 className="font-display mt-10 text-2xl font-bold">Analytics and cookies</h2>
      {analytics.length > 0 ? (
        <p className="mt-3 leading-[1.8]">
          This site uses {analytics.join(", ")} to understand overall traffic. These services may
          set cookies and process usage data under their own privacy policies. Your browser
          settings can block or delete cookies at any time; the site keeps working without them.
        </p>
      ) : (
        <p className="mt-3 leading-[1.8]">
          This site currently runs no third-party analytics or advertising trackers. The only
          preference stored in your browser is your light/dark theme choice.
        </p>
      )}

      <h2 className="font-display mt-10 text-2xl font-bold">Affiliate links</h2>
      <p className="mt-3 leading-[1.8]">
        When you click an affiliate link, the retailer can tell you arrived from this site. What
        the retailer collects after that is covered by the retailer&apos;s own privacy policy.
        See our <Link href="/affiliate-disclosure" className="brand underline underline-offset-2">affiliate disclosure</Link> for
        how commissions work.
      </p>

      <h2 className="font-display mt-10 text-2xl font-bold">Your choices</h2>
      <p className="mt-3 leading-[1.8]">
        You can unsubscribe from the newsletter at any time, and you can ask us to delete a
        contact message you sent. For either, use the{" "}
        <Link href="/contact" className="brand underline underline-offset-2">contact page</Link>
        {site.contactEmail ? (
          <>
            {" "}or email{" "}
            <a href={`mailto:${site.contactEmail}`} className="brand underline underline-offset-2">
              {site.contactEmail}
            </a>
          </>
        ) : null}
        .
      </p>
    </div>
  );
}
