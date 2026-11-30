import Link from "next/link";

import { Card } from "@/features/studio/ui";

type Step = { label: string; body: string; done: boolean; href: string; cta: string };

// The guided path to a first live study, shown until something has launched.
export function FirstStudyGuide({ steps }: { steps: Step[] }) {
  const doneCount = steps.filter((s) => s.done).length;
  const next = steps.find((s) => !s.done);
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-eri-grey-5 bg-eri-grey-2 px-5 py-4">
        <div>
          <p className="text-[12px] font-semibold tracking-wide text-eri-grey-10 uppercase">Get your first study live</p>
          <p className="mt-0.5 font-display text-[22px] font-semibold">{doneCount} of {steps.length} done</p>
        </div>
        <div className="h-2 w-full max-w-[220px] overflow-hidden rounded-full bg-eri-grey-5" aria-hidden="true">
          <div className="h-full rounded-full bg-eri-proof" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
        </div>
      </div>
      <ol className="divide-y divide-eri-grey-4">
        {steps.map((s, k) => {
          const isNext = s === next;
          return (
            <li key={s.label} className={`flex items-start gap-4 px-5 py-4 ${isNext ? "bg-eri-white" : ""}`}>
              <span className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${s.done ? "bg-eri-proof text-eri-paper" : isNext ? "bg-eri-ink text-eri-paper" : "bg-eri-grey-4 text-eri-grey-10"}`}>
                {s.done ? "✓" : k + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className={`text-[15px] font-semibold ${s.done ? "text-eri-grey-10 line-through decoration-eri-grey-8" : ""}`}>{s.label}</p>
                {!s.done && <p className="mt-0.5 text-[14px] text-eri-grey-11">{s.body}</p>}
              </div>
              {isNext && (
                <Link href={s.href} className="eri-press inline-flex min-h-10 shrink-0 items-center rounded-[12px] bg-eri-ink px-4 text-[14px] font-semibold text-eri-paper hover:bg-eri-ink-soft">
                  {s.cta}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
