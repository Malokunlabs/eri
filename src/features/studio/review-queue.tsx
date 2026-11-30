"use client";

/* eslint-disable @next/next/no-img-element -- evidence is served through short-lived signed links */

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { placeName } from "@/features/studio/report-data";
import type { Agent, Evidence, Flag, Interview, InterviewStatus, Place, Question } from "@/features/studio/types";
import { btn, Card, Empty, field, Notice, ReviewBadge } from "@/features/studio/ui";
import { supabaseBrowser } from "@/lib/supabase/client";

const flagLabel: Record<string, string> = {
  speeding: "Too fast",
  straight_lining: "Same answer on every rating",
  gps_outside: "Done outside the place",
  gps_missing: "No location recorded",
  duplicate_photo: "Photo reused from another interview",
  price_out_of_range: "Number outside the believable range",
  duplicate_respondent: "Same respondent interviewed twice",
  missing_evidence: "Required photo missing",
};

type Filter = "pending" | "flagged" | "held" | "accepted" | "rejected" | "all";
type Check = { id: string; interview_id: string; status: string; note: string };

export function ReviewQueue(props: {
  studyId: string;
  interviews: Interview[];
  flags: Flag[];
  evidence: Evidence[];
  agents: Pick<Agent, "id" | "name" | "badge_code">[];
  places: Place[];
  questionsByVersion: Record<number, Question[]>;
  fallbackQuestions: Question[];
  backchecks: Check[];
}) {
  const { studyId, interviews, flags, evidence, agents, places, questionsByVersion, fallbackQuestions, backchecks } = props;
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("pending");
  const [openId, setOpenId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [showPhone, setShowPhone] = useState(false);

  const flagsBy = useMemo(() => {
    const m = new Map<string, Flag[]>();
    flags.forEach((f) => m.set(f.interview_id, [...(m.get(f.interview_id) ?? []), f]));
    return m;
  }, [flags]);
  const evBy = useMemo(() => {
    const m = new Map<string, Evidence[]>();
    evidence.forEach((e) => m.set(e.interview_id, [...(m.get(e.interview_id) ?? []), e]));
    return m;
  }, [evidence]);
  const agentName = (id: string) => agents.find((a) => a.id === id)?.name ?? "Agent";
  const place = (id: string) => places.find((p) => p.id === id);

  const list = interviews.filter((i) =>
    filter === "all" ? true : filter === "flagged" ? i.flag_count > 0 && i.status === "pending" : i.status === filter,
  );
  // On wide screens the first interview is always open; on phones the list
  // shows until one is tapped.
  const selectedId = openId && list.some((i) => i.id === openId) ? openId : list[0]?.id ?? null;
  const open = interviews.find((i) => i.id === selectedId) ?? null;
  const counts: Record<Filter, number> = {
    pending: interviews.filter((i) => i.status === "pending").length,
    flagged: interviews.filter((i) => i.flag_count > 0 && i.status === "pending").length,
    held: interviews.filter((i) => i.status === "held").length,
    accepted: interviews.filter((i) => i.status === "accepted").length,
    rejected: interviews.filter((i) => i.status === "rejected").length,
    all: interviews.length,
  };

  useEffect(() => {
    if (!open) return;
    const ev = evBy.get(open.id) ?? [];
    const need = ev.filter((e) => !urls[e.id]);
    if (need.length === 0) return;
    supabaseBrowser().storage.from("evidence").createSignedUrls(need.map((e) => e.path), 600).then(({ data }) => {
      const next: Record<string, string> = {};
      (data ?? []).forEach((d, k) => { if (d.signedUrl) next[need[k].id] = d.signedUrl; });
      setUrls((u) => ({ ...u, ...next }));
    });
  }, [open, evBy, urls]);

  async function review(ids: string[], status: InterviewStatus) {
    setBusy(true);
    setError("");
    const { error } = await supabaseBrowser().from("interviews").update({ status, review_note: note.trim() || null }).in("id", ids);
    setBusy(false);
    if (error) setError(error.message);
    else {
      setNote("");
      const at = list.findIndex((i) => i.id === selectedId);
      const rest = list.filter((i) => !ids.includes(i.id));
      const nextOpen = rest[Math.min(Math.max(at, 0), rest.length - 1)];
      setOpenId(openId ? nextOpen?.id ?? null : null);
      router.refresh();
    }
  }

  async function backcheck(i: Interview) {
    setBusy(true);
    const sb = supabaseBrowser();
    const a = await sb.from("backchecks").insert({ interview_id: i.id, study_id: studyId, note: note.trim() });
    const b = await sb.from("interviews").update({ status: "held", review_note: note.trim() || "Back-check ordered" }).eq("id", i.id);
    setBusy(false);
    if (a.error || b.error) setError((a.error ?? b.error)!.message);
    else router.refresh();
  }

  async function resolve(c: Check, ok: boolean) {
    setBusy(true);
    const sb = supabaseBrowser();
    await sb.from("backchecks").update({ status: ok ? "confirmed" : "failed", resolved_at: new Date().toISOString() }).eq("id", c.id);
    await sb.from("interviews").update({ status: ok ? "accepted" : "rejected", review_note: ok ? "Back-check confirmed" : "Back-check failed" }).eq("id", c.interview_id);
    setBusy(false);
    router.refresh();
  }

  // Keyboard review: J/K or arrows to move, A accept, H hold, R reject, B back-check.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (e.metaKey || e.ctrlKey || e.altKey || busy) return;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      const at = list.findIndex((i) => i.id === selectedId);
      const move = (d: number) => {
        const next = list[Math.min(list.length - 1, Math.max(0, at + d))];
        if (!next) return;
        e.preventDefault();
        setOpenId(next.id);
        setShowPhone(false);
        document.getElementById(`iv-${next.id}`)?.scrollIntoView({ block: "nearest" });
      };
      const k = e.key.toLowerCase();
      if (k === "j" || e.key === "ArrowDown") move(1);
      else if (k === "k" || e.key === "ArrowUp") move(-1);
      else if (open && !backchecks.some((c) => c.interview_id === open.id && c.status === "open")) {
        if (k === "a") { e.preventDefault(); review([open.id], "accepted"); }
        else if (k === "h") { e.preventDefault(); review([open.id], "held"); }
        else if (k === "r") { e.preventDefault(); review([open.id], "rejected"); }
        else if (k === "b") { e.preventDefault(); backcheck(open); }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const clean = interviews.filter((i) => i.status === "pending" && i.flag_count === 0).map((i) => i.id);

  if (interviews.length === 0) {
    return <Empty title="Nothing to review yet" body="Interviews appear here as soon as an agent's phone sends them. Each one arrives with its automatic checks already run." />;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <div className={`${openId ? "hidden lg:flex" : "flex"} flex-col gap-3`}>
        <div className="flex flex-wrap gap-1.5">
          {(["pending", "flagged", "held", "accepted", "rejected", "all"] as Filter[]).map((f) => (
            <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f}
              className={`rounded-full border px-3 py-1.5 text-[13px] font-semibold capitalize ${filter === f ? "border-eri-ink bg-eri-ink text-eri-paper" : "border-eri-grey-6 bg-eri-white text-eri-grey-11"}`}>
              {f === "pending" ? "To review" : f} · {counts[f]}
            </button>
          ))}
        </div>
        {clean.length > 0 && (
          <button type="button" disabled={busy} onClick={() => review(clean, "accepted")} className={btn.secondary}>
            Accept the {clean.length} with no flags
          </button>
        )}
        {error && <Notice tone="error">{error}</Notice>}
        <p className="hidden text-[12px] text-eri-grey-10 lg:block">
          Keys: <kbd className="font-semibold">J</kbd>/<kbd className="font-semibold">K</kbd> move · <kbd className="font-semibold">A</kbd> accept · <kbd className="font-semibold">H</kbd> hold · <kbd className="font-semibold">R</kbd> reject · <kbd className="font-semibold">B</kbd> back-check
        </p>
        <ul role="listbox" aria-label="Interviews" className="flex max-h-[70vh] flex-col gap-2 overflow-y-auto pr-1">
          {list.map((i) => {
            const p = place(i.place_id);
            return (
              <li key={i.id} id={`iv-${i.id}`} role="option" aria-selected={selectedId === i.id}>
                <button type="button" onClick={() => { setOpenId(i.id); setShowPhone(false); }}
                  className={`w-full rounded-[14px] border p-3 text-left ${selectedId === i.id ? "border-eri-ink bg-eri-white" : "border-eri-grey-5 bg-eri-white hover:border-eri-grey-8"}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold">{agentName(i.agent_id)}</span>
                    <ReviewBadge status={i.status} />
                  </div>
                  <p className="mt-0.5 text-[12px] text-eri-grey-10">
                    {p ? placeName(p) : ""} · {new Date(i.ended_at).toLocaleString("en-NG", { dateStyle: "short", timeStyle: "short" })}
                    {i.flag_count > 0 && <span className="ml-1 font-semibold text-eri-amber">· {i.flag_count} flag{i.flag_count > 1 ? "s" : ""}</span>}
                  </p>
                </button>
              </li>
            );
          })}
          {list.length === 0 && <li className="text-[14px] text-eri-grey-10">Nothing here.</li>}
        </ul>
      </div>

      <div className={openId ? "" : "hidden lg:block"}>
        {openId && (
          <button type="button" onClick={() => setOpenId(null)} className={`${btn.quiet} mb-3 lg:hidden`}>← All interviews</button>
        )}
        {!open ? (
          <Card className="p-8 text-center text-[15px] text-eri-grey-10">Pick an interview to check its answers, evidence and flags.</Card>
        ) : (
          <Card className="p-5">
            {(() => {
              const qs = questionsByVersion[open.version] ?? fallbackQuestions;
              const ev = evBy.get(open.id) ?? [];
              const fl = flagsBy.get(open.id) ?? [];
              const check = backchecks.find((c) => c.interview_id === open.id && c.status === "open");
              const p = place(open.place_id);
              const mins = (new Date(open.ended_at).getTime() - new Date(open.started_at).getTime()) / 60000;
              return (
                <div className="flex flex-col gap-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[18px] font-semibold">{agentName(open.agent_id)} at {p ? placeName(p) : "a place"}</p>
                      <p className="text-[13px] text-eri-grey-10">
                        {new Date(open.started_at).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })} · {mins.toFixed(1)} min · version {open.version}
                        {open.lat != null && <> · <a className="underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${open.lat},${open.lng}`}>see location</a>{open.accuracy_m ? ` (±${Math.round(open.accuracy_m)} m)` : ""}</>}
                      </p>
                    </div>
                    <ReviewBadge status={open.status} />
                  </div>

                  {fl.length > 0 && (
                    <ul className="flex flex-col gap-1.5 rounded-[12px] bg-eri-amber-tint p-3 text-[14px] text-eri-amber">
                      {fl.map((f) => <li key={f.id}><strong>{flagLabel[f.kind] ?? f.kind}</strong>{f.detail && `: ${f.detail}`}</li>)}
                    </ul>
                  )}

                  <dl className="divide-y divide-eri-grey-4">
                    {qs.filter((q) => q.type !== "photo" && q.type !== "audio").map((q) => {
                      const v = open.answers[q.id];
                      if (v === undefined) return null;
                      return (
                        <div key={q.id} className="grid gap-1 py-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-4">
                          <dt className="text-[13px] text-eri-grey-10">{q.label}</dt>
                          <dd className="text-[14px] font-semibold">{Array.isArray(v) ? v.join(", ") : q.type === "price" ? `₦${Number(v).toLocaleString("en-NG")}` : String(v)}</dd>
                        </div>
                      );
                    })}
                  </dl>

                  {ev.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {ev.map((e) => (
                        <figure key={e.id} className="m-0">
                          {e.kind === "photo" ? (
                            urls[e.id] ? <a href={urls[e.id]} target="_blank" rel="noreferrer"><img src={urls[e.id]} alt={qs.find((q) => q.id === e.question_id)?.label ?? "Evidence photo"} className="aspect-[4/3] w-full rounded-[10px] object-cover" /></a> : <div className="aspect-[4/3] animate-pulse rounded-[10px] bg-eri-grey-4" />
                          ) : urls[e.id] ? <audio controls src={urls[e.id]} className="w-full" /> : <div className="h-10 animate-pulse rounded-[10px] bg-eri-grey-4" />}
                          <figcaption className="mt-1 text-[12px] text-eri-grey-10">{qs.find((q) => q.id === e.question_id)?.label}</figcaption>
                        </figure>
                      ))}
                    </div>
                  )}

                  {open.respondent_phone && (
                    <p className="text-[13px] text-eri-grey-11">
                      Respondent agreed to a check call.{" "}
                      {showPhone ? <a className="font-semibold underline" href={`tel:${open.respondent_phone}`}>{open.respondent_phone}</a> : <button type="button" className="font-semibold underline" onClick={() => setShowPhone(true)}>Show number</button>}
                    </p>
                  )}

                  {check ? (
                    <div className="rounded-[12px] border border-eri-grey-5 p-3">
                      <p className="text-[14px] font-semibold">Back-check open</p>
                      {check.note && <p className="text-[13px] text-eri-grey-11">{check.note}</p>}
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button type="button" disabled={busy} className={btn.primary} onClick={() => resolve(check, true)}>Confirmed, accept</button>
                        <button type="button" disabled={busy} className={btn.danger} onClick={() => resolve(check, false)}>Failed, reject</button>
                      </div>
                    </div>
                  ) : (
                    <div className="sticky bottom-0 -mx-5 -mb-5 flex flex-col gap-2 rounded-b-[18px] border-t border-eri-grey-4 bg-eri-white/95 px-5 pt-4 pb-5 backdrop-blur lg:static lg:mx-0 lg:mb-0 lg:rounded-none lg:bg-transparent lg:px-0 lg:pb-0">
                      <input aria-label="Review note" className={field} placeholder="Note for the record (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
                      <div className="flex flex-wrap gap-2">
                        <button type="button" disabled={busy} className={btn.primary} onClick={() => review([open.id], "accepted")}>Accept <kbd className="hidden text-[11px] opacity-60 lg:inline">A</kbd></button>
                        <button type="button" disabled={busy} className={btn.secondary} onClick={() => review([open.id], "held")}>Hold</button>
                        <button type="button" disabled={busy} className={btn.secondary} onClick={() => backcheck(open)}>Order a back-check</button>
                        <button type="button" disabled={busy} className={btn.danger} onClick={() => review([open.id], "rejected")}>Reject</button>
                      </div>
                      <p className="hidden text-[12px] text-eri-grey-10 lg:block">Accepted answers with a photo or recording are graded Verified, without one Verbal. Held answers show as Held in the report until they are checked.</p>
                    </div>
                  )}
                </div>
              );
            })()}
          </Card>
        )}
      </div>
    </div>
  );
}
