"use client";

/* eslint-disable @next/next/no-img-element -- photos are local blobs on the agent's phone */

import { useEffect, useRef, useState } from "react";

import type { Question } from "@/features/studio/types";

export type MediaValue = { evidenceId: string; url: string; kind: "photo" | "audio" };

const box = "min-h-12 w-full rounded-[12px] border border-eri-grey-6 bg-eri-white px-3 text-[16px] text-eri-ink outline-none focus:border-eri-ink";

// One question, rendered for a phone. Used by the live preview in the builder
// and by the offline field app, so what owners preview is what agents get.
export function QuestionField({
  q,
  value,
  onChange,
  onMedia,
  preview = false,
}: {
  q: Question;
  value: unknown;
  onChange: (v: unknown) => void;
  onMedia?: (q: Question, blob: Blob) => void;
  preview?: boolean;
}) {
  const id = `f-${q.id}`;
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-[16px] leading-snug font-semibold text-eri-ink">
        {q.label}
        {q.required && <span className="text-eri-proof"> *</span>}
      </legend>
      {q.help && <p className="-mt-1 text-[13px] text-eri-grey-10">{q.help}</p>}

      {q.type === "single" && (
        <div className="flex flex-col gap-2">
          {(q.options ?? []).map((o) => (
            <label key={o} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-[12px] border px-3 text-[15px] ${value === o ? "border-eri-ink bg-eri-ink text-eri-paper" : "border-eri-grey-6 bg-eri-white"}`}>
              <input type="radio" name={id} value={o} checked={value === o} onChange={() => onChange(o)} className="sr-only" />
              {o}
            </label>
          ))}
        </div>
      )}

      {q.type === "multi" && (
        <div className="flex flex-col gap-2">
          {(q.options ?? []).map((o) => {
            const list = Array.isArray(value) ? (value as string[]) : [];
            const on = list.includes(o);
            return (
              <label key={o} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-[12px] border px-3 text-[15px] ${on ? "border-eri-ink bg-eri-grey-3" : "border-eri-grey-6 bg-eri-white"}`}>
                <input type="checkbox" checked={on} onChange={() => onChange(on ? list.filter((x) => x !== o) : [...list, o])} className="h-5 w-5 accent-[var(--eri-color-ink)]" />
                {o}
              </label>
            );
          })}
        </div>
      )}

      {q.type === "scale" && (
        <div>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => onChange(n)} aria-pressed={value === n} className={`min-h-12 rounded-[12px] border text-[17px] font-semibold ${value === n ? "border-eri-ink bg-eri-ink text-eri-paper" : "border-eri-grey-6 bg-eri-white"}`}>
                {n}
              </button>
            ))}
          </div>
          {(q.low || q.high) && (
            <div className="mt-1.5 flex justify-between text-[12px] text-eri-grey-10">
              <span>{q.low}</span>
              <span>{q.high}</span>
            </div>
          )}
        </div>
      )}

      {(q.type === "number" || q.type === "price") && (
        <div className="relative">
          {q.type === "price" && <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[16px] text-eri-grey-10">₦</span>}
          <input
            id={id}
            type="number"
            inputMode="decimal"
            className={`${box} ${q.type === "price" ? "pl-8" : ""}`}
            value={typeof value === "number" ? value : ""}
            onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))}
          />
        </div>
      )}

      {q.type === "text" && (
        <textarea id={id} rows={3} className={`${box} py-2.5`} value={typeof value === "string" ? value : ""} onChange={(e) => onChange(e.target.value)} />
      )}

      {q.type === "photo" && <PhotoInput q={q} value={value as MediaValue | undefined} preview={preview} onMedia={onMedia} />}
      {q.type === "audio" && <AudioInput q={q} value={value as MediaValue | undefined} preview={preview} onMedia={onMedia} />}
    </fieldset>
  );
}

function PhotoInput({ q, value, preview, onMedia }: { q: Question; value?: MediaValue; preview: boolean; onMedia?: (q: Question, b: Blob) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-col gap-2">
      {value?.url && <img src={value.url} alt="" className="aspect-[4/3] w-full rounded-[12px] object-cover" />}
      <input
        ref={ref}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f && onMedia) onMedia(q, f);
          e.target.value = "";
        }}
      />
      <button type="button" disabled={preview} onClick={() => ref.current?.click()} className="min-h-12 rounded-[12px] border border-dashed border-eri-grey-8 bg-eri-white text-[15px] font-semibold text-eri-ink disabled:opacity-60">
        {value ? "Retake photo" : "Take photo"}
      </button>
    </div>
  );
}

function AudioInput({ q, value, preview, onMedia }: { q: Question; value?: MediaValue; preview: boolean; onMedia?: (q: Question, b: Blob) => void }) {
  const [rec, setRec] = useState<MediaRecorder | null>(null);
  const [secs, setSecs] = useState(0);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!rec) return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [rec]);

  useEffect(() => {
    if (rec && secs >= 90) rec.stop();
  }, [rec, secs]);

  async function start() {
    setErr("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setRec(null);
        if (onMedia) onMedia(q, new Blob(chunks, { type: r.mimeType || "audio/webm" }));
      };
      r.start();
      setSecs(0);
      setRec(r);
    } catch {
      setErr("The microphone is not available. Allow it in your browser settings.");
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {value?.url && !rec && <audio controls src={value.url} className="w-full" />}
      {rec ? (
        <button type="button" onClick={() => rec.stop()} className="min-h-12 rounded-[12px] bg-eri-reject text-[15px] font-semibold text-eri-paper">
          Stop recording · {secs}s
        </button>
      ) : (
        <button type="button" disabled={preview} onClick={start} className="min-h-12 rounded-[12px] border border-dashed border-eri-grey-8 bg-eri-white text-[15px] font-semibold text-eri-ink disabled:opacity-60">
          {value ? "Record again" : "Start recording"}
        </button>
      )}
      {err && <p className="text-[13px] text-eri-reject">{err}</p>}
      <p className="text-[12px] text-eri-grey-10">Up to 90 seconds.</p>
    </div>
  );
}
