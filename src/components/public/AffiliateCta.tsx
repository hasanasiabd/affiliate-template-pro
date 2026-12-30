"use client";

import { ExternalLink, Info } from "lucide-react";

/**
 * Affiliate call-to-action. Demo links ("#demo-link") render as a clearly
 * disabled-looking "Demo link" state instead of pretending to be real.
 * Real links are marked sponsored/nofollow and report the click.
 */
export default function AffiliateCta({
  href,
  slug,
  label = "Check price",
  className = "",
  demo,
}: {
  href: string;
  slug: string;
  label?: string;
  className?: string;
  demo?: boolean;
}) {
  const isDemo = demo ?? (!href || href.startsWith("#"));

  if (isDemo) {
    return (
      <span
        role="note"
        aria-label="Demo link — add your real affiliate link in the admin panel"
        title="Demo link — add your real affiliate link in the admin panel"
        className={`inline-flex cursor-not-allowed items-center gap-1.5 rounded-[10px] border border-dashed border-[var(--line)] px-4 py-2.5 text-sm font-semibold text-[var(--muted)] ${className}`}
      >
        <Info size={15} aria-hidden />
        Demo link
      </span>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="sponsored nofollow noopener"
      className={`btn ${className}`}
      onClick={() => {
        try {
          fetch("/api/track", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ type: "click", slug }),
            keepalive: true,
          }).catch(() => {});
        } catch {
          /* tracking must never block the click */
        }
      }}
    >
      {label}
      <ExternalLink size={15} aria-hidden />
    </a>
  );
}
