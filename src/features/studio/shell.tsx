import Link from "next/link";
import type { ReactNode } from "react";

import { SignOutButton } from "@/features/studio/sign-out";
import { Wordmark } from "@/features/studio/ui";

const nav = [
  { href: "/studio/home", label: "Studies" },
  { href: "/studio/team", label: "Field team" },
  { href: "/studio/plans", label: "Plans" },
];

export function StudioShell({ workspace, plan, admin = false, children }: { workspace?: string; plan?: string; admin?: boolean; children: ReactNode }) {
  const links = admin ? [...nav, { href: "/studio/ops", label: "Ops desk" }, { href: "/studio/agents", label: "Eri agents" }, { href: "/studio/agents/checks", label: "Checks" }] : nav;
  return (
    <div className="eri-app min-h-dvh bg-eri-paper text-eri-ink">
      <header className="sticky top-0 z-30 border-b border-eri-grey-5 bg-eri-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center gap-4 px-4 sm:px-6">
          <Wordmark />
          <nav className="ml-2 hidden items-center gap-1 md:flex" aria-label="Studio">
            {links.map((n) => (
              <Link key={n.href} href={n.href} className="rounded-[10px] px-3 py-2 text-[14px] font-medium text-eri-grey-11 hover:bg-eri-grey-3 hover:text-eri-ink">
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            {workspace && (
              <span className="hidden max-w-[220px] truncate text-[13px] text-eri-grey-10 sm:inline">
                {workspace}
                {plan && <span className="ml-2 rounded-full bg-eri-grey-4 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-eri-grey-11">{plan}</span>}
              </span>
            )}
            <SignOutButton />
          </div>
        </div>
        <nav className="mx-auto flex w-full max-w-[1180px] gap-1 overflow-x-auto px-3 pb-2 md:hidden" aria-label="Studio">
          {links.map((n) => (
            <Link key={n.href} href={n.href} className="shrink-0 rounded-full border border-eri-grey-6 px-3 py-1.5 text-[13px] font-medium text-eri-grey-11">
              {n.label}
            </Link>
          ))}
        </nav>
      </header>
      <main id="main-content" className="mx-auto w-full max-w-[1180px] px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}

export function NotConfigured() {
  return (
    <div className="eri-app grid min-h-dvh place-items-center bg-eri-paper px-4 text-eri-ink">
      <div className="max-w-md text-center">
        <Wordmark href="/" />
        <h1 className="mt-6 font-display text-[30px] font-semibold">Studio is not connected yet</h1>
        <p className="mt-3 text-[15px] text-eri-grey-11">
          Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, then run the migrations in supabase/migrations.
        </p>
      </div>
    </div>
  );
}
