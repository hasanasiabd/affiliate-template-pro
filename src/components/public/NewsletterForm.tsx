"use client";

import { useState } from "react";
import { CheckCircle2, Mail } from "lucide-react";

export default function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const id = compact ? "newsletter-email-footer" : "newsletter-email";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error("failed");
      setState("done");
      setEmail("");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <p className="flex items-center gap-2 text-sm font-medium" role="status">
        <CheckCircle2 size={17} aria-hidden className="brand" />
        You are on the list. One short email when something is worth your money — no spam.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="w-full">
      <label htmlFor={id} className="label">
        Email address
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Mail
            size={16}
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
          />
          <input
            id={id}
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="input pl-9"
          />
        </div>
        <button type="submit" disabled={state === "sending"} className="btn justify-center disabled:opacity-60">
          {state === "sending" ? "Joining…" : "Join free"}
        </button>
      </div>
      {state === "error" ? (
        <p className="mt-2 text-sm text-red-700 dark:text-red-400" role="alert">
          That did not go through. Check the address and try again.
        </p>
      ) : (
        <p className="muted mt-2 text-xs">
          Your address is stored encrypted and never sold. Unsubscribe any time.
        </p>
      )}
    </form>
  );
}
