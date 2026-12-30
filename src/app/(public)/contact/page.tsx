import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { getSite } from "@/lib/catalog";
import ContactForm from "@/components/public/ContactForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Corrections, product suggestions and questions about our reviews — write to us here.",
};

export default async function ContactPage() {
  const site = await getSite();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <h1 className="font-display text-4xl font-bold">Contact us</h1>
          <p className="muted mt-4 text-lg leading-relaxed">
            Spotted a wrong price or a mistake in a review? Want us to test something? Write
            below — a human reads every message.
          </p>
          {site.contactEmail ? (
            <p className="mt-6 flex items-center gap-2">
              <Mail size={17} aria-hidden className="brand" />
              <a
                href={`mailto:${site.contactEmail}`}
                className="font-medium text-[var(--brand)] underline-offset-2 hover:underline"
              >
                {site.contactEmail}
              </a>
            </p>
          ) : null}
          <div className="mt-8 space-y-4">
            <div className="border-l-2 border-[var(--brand)] pl-4">
              <h2 className="font-display text-lg font-semibold">Corrections</h2>
              <p className="muted mt-1 text-sm leading-relaxed">
                Tell us which review and what is wrong. Verified corrections are fixed and noted.
              </p>
            </div>
            <div className="border-l-2 border-[var(--brand)] pl-4">
              <h2 className="font-display text-lg font-semibold">Product suggestions</h2>
              <p className="muted mt-1 text-sm leading-relaxed">
                Suggest gear you are deciding between. Reader requests go to the top of the
                testing queue.
              </p>
            </div>
            <div className="border-l-2 border-[var(--brand)] pl-4">
              <h2 className="font-display text-lg font-semibold">Brands</h2>
              <p className="muted mt-1 text-sm leading-relaxed">
                Sending a sample does not guarantee a review or a good score. Paid placements are
                always labelled as such.
              </p>
            </div>
          </div>
        </div>
        <div>
          <ContactForm />
          <p className="muted mt-4 text-xs leading-relaxed">
            Your message is stored encrypted in our admin inbox and used only to reply to you.
            See the privacy policy for details.
          </p>
        </div>
      </div>
    </div>
  );
}
