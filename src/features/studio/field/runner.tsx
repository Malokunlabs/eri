"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { Frame } from "@/features/studio/field/field-home";
import { compressPhoto, idb, position, sha256, type CachedStudy, type QueuedMedia } from "@/features/studio/field/store";
import { syncQueue } from "@/features/studio/field/sync";
import { useOnline, useServiceWorker } from "@/features/studio/field/use-field";
import { QuestionField, type MediaValue } from "@/features/studio/question-field";
import type { Question } from "@/features/studio/types";
import { btn, Notice } from "@/features/studio/ui";

type Step = "place" | "guide" | "consent" | "questions" | "saved";

const visibleQuestions = (qs: Question[], answers: Record<string, unknown>) =>
  qs.filter((q) => !q.showIf || String(answers[q.showIf.question] ?? "") === q.showIf.equals);

const answered = (v: unknown) =>
  v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && v.length === 0);

export function InterviewRunner({ studyId }: { studyId: string }) {
  useServiceWorker();
  const online = useOnline();
  const [cached, setCached] = useState<CachedStudy | null | undefined>(undefined);
  const [step, setStep] = useState<Step>("place");
  const [placeId, setPlaceId] = useState("");
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [media, setMedia] = useState<Record<string, QueuedMedia & { url: string }>>({});
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [qi, setQi] = useState(0);
  const [count, setCount] = useState(0);
  const started = useRef<{ at: string; lat: number | null; lng: number | null; acc: number | null } | null>(null);

  useEffect(() => {
    (async () => {
      const c = (await idb.getStudy(studyId)) ?? null;
      setCached(c);
      if (c) {
        const seen = await idb.getMeta<boolean>(`guide:${studyId}`);
        if (c.places.length === 1) {
          setPlaceId(c.places[0].id);
          setStep(seen || c.fieldGuide.length === 0 ? "consent" : "guide");
        }
      }
    })();
  }, [studyId]);

  const qs = useMemo(() => (cached ? visibleQuestions(cached.study.instrument.questions, answers) : []), [cached, answers]);

  if (cached === undefined) return <Frame online={online}><p className="text-[15px] text-eri-grey-10">Opening study…</p></Frame>;
  if (cached === null) {
    return (
      <Frame online={online}>
        <h1 className="font-display text-[26px] font-semibold">This study is not on this phone yet</h1>
        <p className="mt-3 text-[15px] text-eri-grey-11">Go back to your studies while you have signal, so the study is saved for offline use.</p>
        <Link href="/f" className={`${btn.primary} mt-5 w-full`}>Back to my studies</Link>
      </Frame>
    );
  }

  const { study, places, fieldGuide, agentId } = cached;
  const place = places.find((p) => p.id === placeId);

  async function beginInterview() {
    const pos = await position(8000);
    started.current = {
      at: new Date().toISOString(),
      lat: pos?.coords.latitude ?? null,
      lng: pos?.coords.longitude ?? null,
      acc: pos?.coords.accuracy ?? null,
    };
    setAnswers({});
    setMedia({});
    setPhone("");
    setError("");
    setQi(0);
    setStep("questions");
    window.scrollTo(0, 0);
  }

  async function onMedia(q: Question, blob: Blob) {
    const file = q.type === "photo" ? await compressPhoto(blob) : blob;
    const pos = await position(5000);
    const evidenceId = crypto.randomUUID();
    const item = {
      evidenceId,
      questionId: q.id,
      kind: q.type === "audio" ? ("audio" as const) : ("photo" as const),
      mime: file.type || (q.type === "audio" ? "audio/webm" : "image/jpeg"),
      blob: file,
      sha256: await sha256(file),
      takenAt: new Date().toISOString(),
      lat: pos?.coords.latitude ?? null,
      lng: pos?.coords.longitude ?? null,
      url: URL.createObjectURL(file),
    };
    setMedia((m) => {
      if (m[q.id]) URL.revokeObjectURL(m[q.id].url);
      return { ...m, [q.id]: item };
    });
    setAnswers((a) => ({ ...a, [q.id]: evidenceId }));
  }

  async function submit() {
    const missing = qs.find((q) => q.required && !answered(answers[q.id]));
    if (missing) {
      setError(`Answer "${missing.label}" before saving.`);
      setQi(qs.findIndex((x) => x.id === missing.id));
      return;
    }
    setSaving(true);
    setError("");
    const visibleIds = new Set(qs.map((q) => q.id));
    const kept = Object.fromEntries(Object.entries(answers).filter(([k, v]) => visibleIds.has(k) && answered(v)));
    const end = await position(8000);
    const s = started.current!;
    const id = crypto.randomUUID();
    const lat = end?.coords.latitude ?? s.lat;
    const lng = end?.coords.longitude ?? s.lng;
    await idb.enqueue({
      id,
      row: {
        id,
        study_id: study.id,
        place_id: placeId,
        agent_id: agentId,
        version: study.version,
        answers: kept,
        respondent_phone: phone.replace(/\D/g, "") || null,
        consent: true,
        consent_at: s.at,
        lat,
        lng,
        accuracy_m: end?.coords.accuracy ?? s.acc,
        started_at: s.at,
        ended_at: new Date().toISOString(),
        device: navigator.userAgent.slice(0, 200),
      },
      media: Object.values(media).filter((m) => visibleIds.has(m.questionId)).map(({ url, ...m }) => {
        URL.revokeObjectURL(url);
        return m;
      }),
      sentInterview: false,
      sentMedia: [],
      error: null,
      queuedAt: new Date().toISOString(),
    });
    setSaving(false);
    setCount((n) => n + 1);
    setStep("saved");
    window.scrollTo(0, 0);
    if (navigator.onLine) syncQueue();
  }

  return (
    <Frame online={online}>
      <Link href="/f" className="text-[13px] font-semibold text-eri-grey-10">← My studies</Link>
      <h1 className="mt-2 font-display text-[26px] leading-tight font-semibold">{study.title}</h1>
      {place && step !== "place" && <p className="mt-1 text-[14px] text-eri-grey-10">{[place.market, place.area, place.state].filter(Boolean).join(", ")}</p>}

      {step === "place" && (
        <div className="mt-6 flex flex-col gap-3">
          <p className="text-[15px] font-semibold">Where are you working now?</p>
          {places.map((p) => (
            <button key={p.id} type="button" onClick={async () => {
              setPlaceId(p.id);
              const seen = await idb.getMeta<boolean>(`guide:${studyId}`);
              setStep(seen || fieldGuide.length === 0 ? "consent" : "guide");
            }} className="min-h-14 rounded-[14px] border border-eri-grey-6 bg-eri-white px-4 text-left text-[15px] font-semibold">
              {p.market || p.area || p.state}
              <span className="block text-[12px] font-normal text-eri-grey-10">{[p.area, p.state].filter(Boolean).join(", ")}</span>
            </button>
          ))}
        </div>
      )}

      {step === "guide" && (
        <div className="mt-6">
          <h2 className="text-[17px] font-semibold">Before your first interview</h2>
          <ol className="mt-3 flex list-decimal flex-col gap-3 pl-5 text-[15px] leading-relaxed text-eri-grey-11">
            {fieldGuide.map((g) => <li key={g}>{g}</li>)}
          </ol>
          <button type="button" className={`${btn.primary} mt-6 w-full`} onClick={async () => { await idb.setMeta(`guide:${studyId}`, true); setStep("consent"); }}>
            I understand
          </button>
        </div>
      )}

      {step === "consent" && (
        <div className="mt-6">
          <p className="text-[13px] font-semibold tracking-wide text-eri-grey-10 uppercase">Read this to the respondent</p>
          <blockquote className="mt-3 rounded-[16px] border-l-4 border-eri-proof bg-eri-white p-4 text-[16px] leading-relaxed whitespace-pre-line">
            {study.consent_text}
          </blockquote>
          <div className="mt-6 flex flex-col gap-3">
            <button type="button" className={btn.primary} onClick={beginInterview}>They agreed. Start</button>
            <button type="button" className={btn.secondary} onClick={() => setError("Thank them and move on. Nothing is recorded when someone declines.")}>They declined</button>
          </div>
          {error && <div className="mt-3"><Notice>{error}</Notice></div>}
          {places.length > 1 && <button type="button" className={`${btn.quiet} mt-4`} onClick={() => setStep("place")}>Change place</button>}
        </div>
      )}

      {step === "questions" && (() => {
        // One question per screen: bigger targets, less scrolling in the sun,
        // and the agent always knows how far along they are.
        const total = qs.length + 1;
        const at = Math.min(qi, total - 1);
        const q = qs[at];
        const last = at === total - 1;
        const next = () => {
          if (q && q.required && !answered(answers[q.id])) {
            setError("This one needs an answer before you go on.");
            return;
          }
          setError("");
          setQi(at + 1);
          window.scrollTo(0, 0);
        };
        return (
          <div className="mt-5 flex flex-col gap-6 pb-32">
            <div>
              <div className="flex justify-between text-[12px] font-semibold text-eri-grey-10">
                <span>{last ? "Last step" : `Question ${at + 1} of ${qs.length}`}</span>
                <span>{Math.round((at / total) * 100)}%</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-eri-grey-4">
                <div className="h-full rounded-full bg-eri-proof transition-[width] duration-300" style={{ width: `${(at / total) * 100}%` }} />
              </div>
            </div>
            {q ? (
              <div id={`q-${q.id}`} key={q.id}>
                <QuestionField
                  q={q}
                  value={q.type === "photo" || q.type === "audio" ? (media[q.id] ? ({ evidenceId: media[q.id].evidenceId, url: media[q.id].url, kind: media[q.id].kind } satisfies MediaValue) : undefined) : answers[q.id]}
                  onChange={(v) => { setError(""); setAnswers((a) => ({ ...a, [q.id]: v })); }}
                  onMedia={onMedia}
                />
              </div>
            ) : (
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 text-[16px] font-semibold">Respondent phone (optional)</legend>
                <p className="-mt-1 text-[13px] text-eri-grey-10">Only if they agree to a short call to check the interview happened. Never shown in reports.</p>
                <input inputMode="tel" className="min-h-12 rounded-[12px] border border-eri-grey-6 bg-eri-white px-3 text-[16px]" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </fieldset>
            )}
            <div className="fixed inset-x-0 bottom-0 border-t border-eri-grey-5 bg-eri-paper/95 p-3 backdrop-blur">
              <div className="mx-auto flex max-w-[520px] flex-col gap-2">
                {error && <Notice tone="error">{error}</Notice>}
                <div className="flex gap-2">
                  {at > 0 && (
                    <button type="button" onClick={() => { setError(""); setQi(at - 1); }} className={`${btn.secondary} min-h-13 px-5 text-[16px]`}>Back</button>
                  )}
                  {last ? (
                    <button type="button" disabled={saving} onClick={submit} className={`${btn.primary} min-h-13 flex-1 text-[16px]`}>
                      {saving ? "Saving" : "Save interview"}
                    </button>
                  ) : (
                    <button type="button" onClick={next} className={`${btn.primary} min-h-13 flex-1 text-[16px]`}>
                      {q && !q.required && !answered(answers[q.id]) ? "Skip" : "Next"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {step === "saved" && (
        <div className="mt-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-eri-proof-tint text-[26px] text-eri-proof">✓</div>
          <h2 className="mt-4 font-display text-[26px] font-semibold">Saved on this phone</h2>
          <p className="mt-2 text-[15px] text-eri-grey-11">{online ? "Sending now." : "It will send by itself when you have signal."} {count} done this session.</p>
          <button type="button" className={`${btn.primary} mt-6 w-full`} onClick={() => setStep("consent")}>Next interview</button>
          <Link href="/f" className={`${btn.secondary} mt-3 w-full`}>Back to my studies</Link>
        </div>
      )}
    </Frame>
  );
}
