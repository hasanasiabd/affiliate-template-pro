import { ChevronDown } from "lucide-react";

export default function FaqList({ faqs }: { faqs: { q: string; a: string }[] }) {
  if (faqs.length === 0) return null;
  return (
    <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
      {faqs.map((f, i) => (
        <details key={i} className="group py-1">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium [&::-webkit-details-marker]:hidden">
            {f.q}
            <ChevronDown
              size={18}
              aria-hidden
              className="shrink-0 text-[var(--muted)] transition-transform group-open:rotate-180"
            />
          </summary>
          <p className="muted max-w-3xl pb-4 leading-relaxed">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
