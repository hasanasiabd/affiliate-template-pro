"use client";

import { useEffect, useRef } from "react";

/** Reports one product view per page load. */
export default function ViewTracker({ slug }: { slug: string }) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "view", slug }),
      keepalive: true,
    }).catch(() => {});
  }, [slug]);
  return null;
}
