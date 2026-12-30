import Link from "next/link";
import { getAiConfig, getSite } from "@/lib/catalog";
import ThemeToggle from "@/components/public/ThemeToggle";
import NewsletterForm from "@/components/public/NewsletterForm";
import ChatWidget from "@/components/chat/ChatWidget";

const NAV = [
  { label: "Top Picks", href: "/#top-picks" },
  { label: "Reviews", href: "/products" },
  { label: "Guides", href: "/blog" },
  { label: "Compare", href: "/compare" },
  { label: "About", href: "/about" },
];

/** Visitor chrome only. Admin pages never render this layout. */
export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [site, ai] = await Promise.all([getSite(), getAiConfig()]);
  return (
    <>
          {site.disclosure ? (
            <div className="border-b border-[var(--line)] bg-[var(--card)]">
              <p className="muted mx-auto max-w-6xl px-4 py-2 text-center text-xs leading-relaxed sm:px-6">
                {site.disclosure}{" "}
                <Link href="/affiliate-disclosure" className="brand font-medium underline underline-offset-2">
                  How we make money
                </Link>
              </p>
            </div>
          ) : null}

          <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--paper)]/95 backdrop-blur-sm">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
              <Link href="/" className="flex items-baseline gap-2" aria-label={`${site.siteName} home`}>
                <span className="font-display text-2xl font-bold tracking-tight">
                  {site.logoText || site.siteName}
                </span>
                <span className="brand hidden text-lg font-bold sm:inline" aria-hidden>
                  .
                </span>
              </Link>
              <div className="flex items-center gap-2">
                <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
                  {NAV.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-[var(--card)] hover:text-[var(--brand)]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <ThemeToggle />
              </div>
            </div>
            <nav aria-label="Main mobile" className="flex gap-1 overflow-x-auto px-4 pb-2 md:hidden">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap rounded-full border border-[var(--line)] px-3 py-1.5 text-sm font-medium"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </header>
      <main id="main">{children}</main>
          <footer className="mt-20 border-t border-[var(--line)] bg-[var(--card)]">
            <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
              <div>
                <p className="font-display text-xl font-bold">{site.siteName}</p>
                <p className="muted mt-2 max-w-sm text-sm leading-relaxed">{site.description}</p>
                <div className="mt-5 max-w-sm">
                  <p className="mb-2 text-sm font-semibold">The short list, by email</p>
                  <NewsletterForm compact />
                </div>
              </div>
              <nav aria-label="Explore">
                <p className="text-sm font-semibold">Explore</p>
                <ul className="muted mt-3 space-y-2 text-sm">
                  <li><Link className="hover:text-[var(--brand)]" href="/#top-picks">Top picks</Link></li>
                  <li><Link className="hover:text-[var(--brand)]" href="/products">All reviews</Link></li>
                  <li><Link className="hover:text-[var(--brand)]" href="/blog">Buying guides</Link></li>
                  <li><Link className="hover:text-[var(--brand)]" href="/compare">Compare products</Link></li>
                  <li><Link className="hover:text-[var(--brand)]" href="/about">About &amp; how we test</Link></li>
                </ul>
              </nav>
              <nav aria-label="Legal">
                <p className="text-sm font-semibold">The fine print</p>
                <ul className="muted mt-3 space-y-2 text-sm">
                  <li><Link className="hover:text-[var(--brand)]" href="/affiliate-disclosure">Affiliate disclosure</Link></li>
                  <li><Link className="hover:text-[var(--brand)]" href="/privacy">Privacy policy</Link></li>
                  <li><Link className="hover:text-[var(--brand)]" href="/terms">Terms of use</Link></li>
                  <li><Link className="hover:text-[var(--brand)]" href="/contact">Contact</Link></li>
                </ul>
              </nav>
            </div>
            <div className="border-t border-[var(--line)]">
              <div className="muted mx-auto max-w-6xl space-y-2 px-4 py-5 text-xs leading-relaxed sm:px-6">
                {site.disclosure ? <p>{site.disclosure}</p> : null}
                <p>
                  © {new Date().getFullYear()} {site.siteName}. Prices and availability change —
                  always confirm on the retailer&apos;s page before buying.
                </p>
              </div>
            </div>
          </footer>
      {ai.enabled ? (
        <ChatWidget agentName={ai.agentName} welcome={ai.welcome} quickPrompts={ai.quickPrompts} />
      ) : null}
    </>
  );
}
