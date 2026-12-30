import type { ReactNode } from "react";
import { getSite } from "@/lib/catalog";

export const dynamic = "force-dynamic";

/** Admin chrome: clean panel look, small admin footer only — never the visitor footer. */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const site = await getSite();
  return (
    <>
      <main id="main">{children}</main>
      <footer className="border-t border-[var(--line)]">
        <div className="muted mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs sm:px-6">
          <span>{site.siteName} · Admin panel</span>
          <span>Changes save to your site data. Keep your login and 2FA safe.</span>
        </div>
      </footer>
    </>
  );
}
