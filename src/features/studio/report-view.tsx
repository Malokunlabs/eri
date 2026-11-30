import { buildFindings, type Finding, type ReportInterview } from "@/features/studio/report-data";
import type { Grade, Place, Question } from "@/features/studio/types";
import { GradeBadge, naira } from "@/features/studio/ui";

// The report as clients read it: every figure states how many answers sit
// behind it and how many of those are backed by a photo or recording.

function Grades({ g, n }: { g: Record<Grade, number>; n: number }) {
  if (!n) return null;
  const top: Grade = g.verified >= g.verbal && g.verified >= g.held ? "verified" : g.held > g.verbal ? "held" : "verbal";
  return (
    <div className="flex flex-wrap items-center gap-2 text-[12px] text-eri-grey-10">
      <GradeBadge grade={top} />
      <span>{n} answers · {g.verified} verified, {g.verbal} verbal{g.held ? `, ${g.held} held` : ""}</span>
    </div>
  );
}

function Bar({ pct }: { pct: number }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-eri-grey-4">
      <div className="h-full rounded-full bg-eri-ink" style={{ width: `${pct}%` }} />
    </div>
  );
}

function FindingCard({ f }: { f: Finding }) {
  return (
    <section className="break-inside-avoid rounded-[18px] border border-eri-grey-5 bg-eri-white p-5">
      <h3 className="text-[16px] font-semibold">{f.q.label}</h3>
      <div className="mt-2"><Grades g={f.grades} n={f.n} /></div>
      {f.n === 0 && <p className="mt-3 text-[14px] text-eri-grey-10">No accepted answers yet.</p>}
      {f.n > 0 && f.kind === "choice" && (
        <ul className="mt-4 flex flex-col gap-2.5">
          {f.rows.filter((r) => r.count > 0).map((r) => (
            <li key={r.label} className="grid grid-cols-[minmax(0,1fr)_56px] items-center gap-x-3 gap-y-1 text-[14px]">
              <span className="truncate">{r.label}</span>
              <span className="text-right font-semibold">{r.pct}%</span>
              <div className="col-span-2"><Bar pct={r.pct} /></div>
            </li>
          ))}
        </ul>
      )}
      {f.n > 0 && f.kind === "numeric" && (
        <div className="mt-4">
          <p className="font-display text-[34px] leading-none font-semibold">{f.q.type === "price" ? naira(f.median) : f.median.toLocaleString("en-NG")}</p>
          <p className="mt-1 text-[13px] text-eri-grey-10">median · range {f.q.type === "price" ? `${naira(f.min)} to ${naira(f.max)}` : `${f.min} to ${f.max}`}</p>
          {f.byPlace.length > 1 && (
            <ul className="mt-4 flex flex-col gap-1.5 text-[14px]">
              {f.byPlace.map((p) => (
                <li key={p.place} className="flex justify-between gap-3 border-t border-eri-grey-4 pt-1.5">
                  <span>{p.place} <span className="text-eri-grey-10">({p.n})</span></span>
                  <span className="font-semibold">{f.q.type === "price" ? naira(p.median) : p.median.toLocaleString("en-NG")}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {f.n > 0 && f.kind === "scale" && (
        <div className="mt-4">
          <p className="font-display text-[34px] leading-none font-semibold">{f.mean.toFixed(1)}<span className="text-[18px] text-eri-grey-10"> / 5</span></p>
          <div className="mt-3 grid grid-cols-5 items-end gap-1.5" aria-label="Spread of ratings">
            {f.dist.map((c, k) => {
              const max = Math.max(...f.dist, 1);
              return (
                <div key={k} className="flex flex-col items-center gap-1">
                  <div className="w-full rounded-t-[6px] bg-eri-ink" style={{ height: `${Math.max(4, (c / max) * 64)}px` }} />
                  <span className="text-[12px] text-eri-grey-10">{k + 1}</span>
                </div>
              );
            })}
          </div>
          {(f.q.low || f.q.high) && <p className="mt-1 flex justify-between text-[12px] text-eri-grey-10"><span>{f.q.low}</span><span>{f.q.high}</span></p>}
        </div>
      )}
      {f.n > 0 && f.kind === "text" && (
        <ul className="mt-4 flex flex-col gap-2">
          {f.quotes.map((t, k) => <li key={k} className="border-l-2 border-eri-proof pl-3 text-[14px] leading-relaxed text-eri-grey-11">&ldquo;{t}&rdquo;</li>)}
        </ul>
      )}
      {f.n > 0 && f.kind === "media" && <p className="mt-3 text-[14px] text-eri-grey-11">{f.n} {f.q.type === "audio" ? "recordings" : "photos"} on file, each with place and time.</p>}
    </section>
  );
}

export function ReportView({ questions, places, interviews, headline, summary, workspace }: {
  questions: Question[];
  places: Pick<Place, "id" | "market" | "area" | "state" | "quota">[];
  interviews: ReportInterview[];
  headline: string;
  summary: string;
  workspace?: string;
}) {
  const findings = buildFindings(questions, places, interviews);
  const usable = interviews.filter((i) => i.status === "accepted" || i.status === "held");
  const verified = usable.filter((i) => i.status === "accepted" && i.evidence.length > 0).length;
  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-[22px] bg-eri-ink p-6 text-eri-paper sm:p-8">
        {workspace && <p className="text-[13px] text-eri-grey-8">{workspace}</p>}
        <h2 className="mt-1 max-w-[30ch] font-display text-[30px] leading-[1.1] font-semibold sm:text-[40px]">{headline || "Findings"}</h2>
        {summary && <p className="mt-4 max-w-[70ch] text-[16px] leading-relaxed whitespace-pre-line text-eri-grey-7">{summary}</p>}
        <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-white/15 pt-5">
          <div><dt className="text-[12px] text-eri-grey-8">Interviews</dt><dd className="font-display text-[28px] font-semibold">{usable.length}</dd></div>
          <div><dt className="text-[12px] text-eri-grey-8">With photo or audio</dt><dd className="font-display text-[28px] font-semibold">{verified}</dd></div>
          <div><dt className="text-[12px] text-eri-grey-8">Places</dt><dd className="font-display text-[28px] font-semibold">{places.length}</dd></div>
        </dl>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {findings.map((f) => <FindingCard key={f.q.id} f={f} />)}
      </div>
      <p className="text-[12px] text-eri-grey-10">
        Verified: accepted after review and backed by a photo or recording. Verbal: accepted, on the respondent&apos;s word. Held: waiting for a back-check. Rejected interviews are left out.
      </p>
    </div>
  );
}
