import type { Metadata } from "next";
import Script from "next/script";
import { Fraunces, Inter } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { getSite, getTracking } from "@/lib/catalog";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  axes: ["opsz"],
});

export async function generateMetadata(): Promise<Metadata> {
  const [site, tracking] = await Promise.all([getSite(), getTracking()]);
  const verification: Metadata["verification"] = {};
  if (tracking.googleVerification) verification.google = tracking.googleVerification;
  if (tracking.bingVerification)
    verification.other = { "msvalidate.01": tracking.bingVerification };
  return {
    metadataBase: site.siteUrl ? new URL(site.siteUrl) : undefined,
    title: { default: `${site.siteName} — ${site.tagline}`, template: `%s | ${site.siteName}` },
    description: site.description,
    openGraph: {
      type: "website",
      siteName: site.siteName,
      title: `${site.siteName} — ${site.tagline}`,
      description: site.description,
      url: site.siteUrl || undefined,
    },
    twitter: { card: "summary_large_image", title: site.siteName, description: site.description },
    verification,
  };
}

/** Tracking IDs come from the admin panel; only allow the characters real IDs use. */
function cleanId(id: string): string {
  return /^[A-Za-z0-9_-]+$/.test(id.trim()) ? id.trim() : "";
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [site, tracking] = await Promise.all([getSite(), getTracking()]);
  const ga4 = cleanId(tracking.ga4Id);
  const metaPixel = cleanId(tracking.metaPixelId);
  const clarity = cleanId(tracking.clarityId);
  const brandColor = /^#[0-9a-fA-F]{6}$/.test(site.brandColor) ? site.brandColor : "";

  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${fraunces.variable}`}>
      <body>
        {brandColor ? <style>{`:root:not(.dark){--brand:${brandColor}}`}</style> : null}
        {site.customCss ? <style>{site.customCss}</style> : null}
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-[var(--card)] focus:px-4 focus:py-2 focus:font-semibold"
          >
            Skip to content
          </a>

          {children}

        </ThemeProvider>

        {ga4 ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4}`} strategy="afterInteractive" />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4}');`}
            </Script>
          </>
        ) : null}
        {metaPixel ? (
          <Script id="meta-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixel}');fbq('track','PageView');`}
          </Script>
        ) : null}
        {clarity ? (
          <Script id="clarity" strategy="afterInteractive">
            {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script","${clarity}");`}
          </Script>
        ) : null}
        {site.customJs ? (
          <Script id="custom-js" strategy="afterInteractive">
            {site.customJs}
          </Script>
        ) : null}
      </body>
    </html>
  );
}
