"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";

const ORDER = ["system", "light", "dark"] as const;
const LABELS: Record<string, string> = { system: "System", light: "Light", dark: "Dark" };

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);

  const current = mounted && theme ? theme : "system";
  const next = ORDER[(ORDER.indexOf(current as (typeof ORDER)[number]) + 1) % ORDER.length];
  const Icon = current === "dark" ? Moon : current === "light" ? Sun : Monitor;

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Theme: ${LABELS[current]}. Switch to ${LABELS[next]}.`}
      title={`Theme: ${LABELS[current]}`}
      className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--line)] px-2.5 py-2 text-sm font-medium hover:border-[var(--brand)]"
    >
      <Icon size={16} aria-hidden />
      <span className="hidden sm:inline">{LABELS[current]}</span>
    </button>
  );
}
