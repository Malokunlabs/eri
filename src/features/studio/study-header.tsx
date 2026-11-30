"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import type { Study } from "@/features/studio/types";
import { btn, Notice, StudyBadge } from "@/features/studio/ui";
import { supabaseBrowser } from "@/lib/supabase/client";

type Ready = { questions: number; places: number; assigned: number; consent: boolean };

export function StudyHeader({ study, canEdit, ready }: { study: Study; canEdit: boolean; ready: Ready }) {
  const pathname = usePathname();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const base = `/studio/s/${study.id}`;
  const tabs = [
    { href: base, label: "Design" },
    { href: `${base}/places`, label: "Places and team" },
    { href: `${base}/live`, label: "Live" },
    { href: `${base}/review`, label: "Review" },
    { href: `${base}/report`, label: "Report" },
  ];

  const missing = [
    ready.questions === 0 && "add at least one question",
    !ready.consent && "write a consent script",
    ready.places === 0 && "add a place",
    ready.assigned === 0 && "assign a field agent to a place",
  ].filter(Boolean) as string[];

  async function setStatus(status: Study["status"]) {
    setBusy(true);
    setError("");
    const { error } = await supabaseBrowser().from("studies").update({ status }).eq("id", study.id);
    setBusy(false);
    if (error) setError(error.message);
    else router.refresh();
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link href="/studio/home" className="text-[13px] font-medium text-eri-grey-10 hover:text-eri-ink">All studies</Link>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-[30px] leading-tight font-semibold tracking-[-0.02em] sm:text-[36px]">{study.title}</h1>
            <StudyBadge status={study.status} />
            {study.status !== "draft" && <span className="text-[12px] text-eri-grey-10">Version {study.version}</span>}
          </div>
        </div>
        {canEdit && (
          <div className="flex flex-wrap gap-2">
            {study.status === "draft" && (
              <button type="button" disabled={busy || missing.length > 0} onClick={() => setStatus("live")} className={btn.primary} title={missing.length ? `First ${missing.join(", ")}` : "Agents can start interviewing"}>
                Launch study
              </button>
            )}
            {study.status === "live" && (
              <button type="button" disabled={busy} onClick={() => setStatus("closed")} className={btn.secondary}>Close fieldwork</button>
            )}
            {study.status === "closed" && (
              <button type="button" disabled={busy} onClick={() => setStatus("live")} className={btn.secondary}>Reopen fieldwork</button>
            )}
          </div>
        )}
      </div>
      {canEdit && study.status === "draft" && missing.length > 0 && (
        <p className="mt-3 text-[14px] text-eri-grey-11">To launch, {missing.join(", ")}.</p>
      )}
      {error && <div className="mt-3"><Notice tone="error">{error}</Notice></div>}
      <nav className="mt-6 flex gap-1 overflow-x-auto border-b border-eri-grey-5" aria-label="Study">
        {tabs.map((t) => {
          const active = pathname === t.href;
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={`-mb-px shrink-0 border-b-2 px-3 py-2.5 text-[14px] font-semibold ${active ? "border-eri-ink text-eri-ink" : "border-transparent text-eri-grey-10 hover:text-eri-ink"}`}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
