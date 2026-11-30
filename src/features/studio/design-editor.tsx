"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { QuestionField } from "@/features/studio/question-field";
import { templateByKey } from "@/features/studio/templates";
import type { Question, QuestionType, Study } from "@/features/studio/types";
import { btn, Card, field, Notice } from "@/features/studio/ui";
import { supabaseBrowser } from "@/lib/supabase/client";

const types: { value: QuestionType; label: string }[] = [
  { value: "single", label: "One choice" },
  { value: "multi", label: "Several choices" },
  { value: "scale", label: "Rating 1 to 5" },
  { value: "price", label: "Price (₦)" },
  { value: "number", label: "Number" },
  { value: "text", label: "Open text" },
  { value: "photo", label: "Photo" },
  { value: "audio", label: "Audio clip" },
];

const slug = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 32) || "q";

export function DesignEditor({ study, canEdit }: { study: Study; canEdit: boolean }) {
  const router = useRouter();
  const [title, setTitle] = useState(study.title);
  const [question, setQuestion] = useState(study.question);
  const [consent, setConsent] = useState(study.consent_text);
  const [minMinutes, setMinMinutes] = useState(String(study.min_minutes));
  const [qs, setQs] = useState<Question[]>(study.instrument.questions ?? []);
  const [open, setOpen] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);

  // Drag a question onto another to move it there. The arrow buttons stay
  // for keyboard and touch users.
  const dropOn = (targetId: string) =>
    setQs((list) => {
      if (!dragId || dragId === targetId) return list;
      const from = list.findIndex((q) => q.id === dragId);
      const to = list.findIndex((q) => q.id === targetId);
      if (from < 0 || to < 0) return list;
      const next = [...list];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  const [preview, setPreview] = useState<Record<string, unknown>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const template = templateByKey(study.template_key);

  const dirty = useMemo(
    () =>
      title !== study.title ||
      question !== study.question ||
      consent !== study.consent_text ||
      Number(minMinutes) !== Number(study.min_minutes) ||
      JSON.stringify(qs) !== JSON.stringify(study.instrument.questions ?? []),
    [title, question, consent, minMinutes, qs, study],
  );

  const update = (id: string, patch: Partial<Question>) =>
    setQs((list) => list.map((q) => (q.id === id ? { ...q, ...patch } : q)));

  const move = (i: number, d: -1 | 1) =>
    setQs((list) => {
      const j = i + d;
      if (j < 0 || j >= list.length) return list;
      const next = [...list];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  function add() {
    const taken = new Set(qs.map((q) => q.id));
    let id = `q${qs.length + 1}`;
    let n = qs.length + 1;
    while (taken.has(id)) id = `q${++n}`;
    const q: Question = { id, type: "single", label: "New question", options: ["Option 1", "Option 2"] };
    setQs((list) => [...list, q]);
    setOpen(id);
  }

  async function save() {
    setBusy(true);
    setMsg(null);
    const bad = qs.find((q) => !q.label.trim() || ((q.type === "single" || q.type === "multi") && (q.options ?? []).filter(Boolean).length < 2));
    if (bad) {
      setBusy(false);
      setMsg({ tone: "error", text: `"${bad.label || bad.id}" needs a label and, for choices, at least two options.` });
      return;
    }
    const cleaned = qs.map((q) => ({ ...q, options: q.options?.map((o) => o.trim()).filter(Boolean) }));
    const { error } = await supabaseBrowser()
      .from("studies")
      .update({
        title: title.trim() || "Untitled study",
        question: question.trim(),
        consent_text: consent,
        min_minutes: Math.max(0, Number(minMinutes) || 0),
        instrument: { questions: cleaned },
      })
      .eq("id", study.id);
    setBusy(false);
    if (error) setMsg({ tone: "error", text: error.message });
    else {
      setMsg({ tone: "ok", text: study.status === "live" ? "Saved as a new version. Agents get it the next time they open the study." : "Saved." });
      router.refresh();
    }
  }

  const visible = qs.filter((q) => !q.showIf || String(preview[q.showIf.question] ?? "") === q.showIf.equals);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex flex-col gap-6">
        <Card className="grid gap-4 p-5">
          <div className="grid gap-1.5">
            <label htmlFor="title" className="text-[14px] font-semibold">Study name</label>
            <input id="title" className={field} value={title} disabled={!canEdit} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="question" className="text-[14px] font-semibold">What do you need to know?</label>
            <textarea id="question" rows={2} className={`${field} py-2`} value={question} disabled={!canEdit} onChange={(e) => setQuestion(e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="consent" className="text-[14px] font-semibold">Consent script</label>
            <textarea id="consent" rows={5} className={`${field} py-2 leading-relaxed`} value={consent} disabled={!canEdit} onChange={(e) => setConsent(e.target.value)} />
            <p className="text-[12px] text-eri-grey-10">Agents read this before the first question. No interview can start without a recorded yes.</p>
          </div>
          <div className="grid max-w-[260px] gap-1.5">
            <label htmlFor="mins" className="text-[14px] font-semibold">Fastest real interview (minutes)</label>
            <input id="mins" type="number" min={0} step={0.5} className={field} value={minMinutes} disabled={!canEdit} onChange={(e) => setMinMinutes(e.target.value)} />
            <p className="text-[12px] text-eri-grey-10">Anything quicker is flagged for review.</p>
          </div>
        </Card>

        <div>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-[24px] font-semibold">Questions</h2>
            {canEdit && <button type="button" onClick={add} className={btn.secondary}>Add question</button>}
          </div>
          <ol className="mt-4 flex flex-col gap-3">
            {qs.map((q, i) => (
              <li
                key={q.id}
                draggable={canEdit && open !== q.id}
                onDragStart={(e) => { setDragId(q.id); e.dataTransfer.effectAllowed = "move"; }}
                onDragOver={(e) => { if (dragId) { e.preventDefault(); dropOn(q.id); } }}
                onDragEnd={() => setDragId(null)}
                className={dragId === q.id ? "opacity-50" : ""}
              >
                <Card className={`p-4 ${canEdit && open !== q.id ? "cursor-grab active:cursor-grabbing" : ""}`}>
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-eri-grey-4 text-[12px] font-semibold text-eri-grey-11">{i + 1}</span>
                    <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setOpen(open === q.id ? null : q.id)} aria-expanded={open === q.id}>
                      <p className="text-[15px] font-semibold">{q.label}{q.required && <span className="text-eri-proof"> *</span>}</p>
                      <p className="mt-0.5 text-[12px] text-eri-grey-10">
                        {types.find((t) => t.value === q.type)?.label}
                        {q.showIf && ` · only if "${qs.find((x) => x.id === q.showIf?.question)?.label ?? q.showIf.question}" is ${q.showIf.equals}`}
                      </p>
                    </button>
                    {canEdit && (
                      <div className="flex shrink-0 gap-0.5">
                        <button type="button" className={btn.quiet} onClick={() => move(i, -1)} aria-label="Move up">↑</button>
                        <button type="button" className={btn.quiet} onClick={() => move(i, 1)} aria-label="Move down">↓</button>
                      </div>
                    )}
                  </div>
                  {open === q.id && canEdit && (
                    <QuestionEditor q={q} all={qs} onChange={(p) => update(q.id, p)} onRemove={() => setQs((l) => l.filter((x) => x.id !== q.id))} onRename={(label) => {
                      const patch: Partial<Question> = { label };
                      if (study.status === "draft" && /^q\d+$/.test(q.id)) {
                        const next = slug(label);
                        if (!qs.some((x) => x.id === next)) patch.id = next;
                      }
                      if (patch.id) {
                        const oldId = q.id;
                        setQs((list) => list.map((x) => x.id === oldId ? { ...x, ...patch } : x.showIf?.question === oldId ? { ...x, showIf: { ...x.showIf, question: patch.id! } } : x));
                        setOpen(patch.id);
                      } else update(q.id, patch);
                    }} />
                  )}
                </Card>
              </li>
            ))}
          </ol>
        </div>

        {canEdit && (
          <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-[16px] border border-eri-grey-5 bg-eri-paper/95 p-3 backdrop-blur">
            <button type="button" disabled={!dirty || busy} onClick={save} className={btn.primary}>{busy ? "Saving" : "Save changes"}</button>
            {study.status === "live" && dirty && <span className="text-[13px] text-eri-grey-11">Saving a live study creates a new version. Answers already sent keep their version.</span>}
            {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
          </div>
        )}

        {template && (
          <Card className="p-5">
            <h2 className="font-display text-[20px] font-semibold">Field guide</h2>
            <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-[14px] text-eri-grey-11">
              {template.fieldGuide.map((g) => <li key={g}>{g}</li>)}
            </ul>
            <p className="mt-3 text-[12px] text-eri-grey-10">Agents see this guide in their field app before their first interview.</p>
          </Card>
        )}
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <p className="mb-2 text-[13px] font-semibold text-eri-grey-10">What agents see on their phone</p>
        <div className="mx-auto w-full max-w-[340px] rounded-[34px] border-[10px] border-eri-ink bg-eri-paper p-4 shadow-[0_20px_60px_rgb(33_31_28/18%)]">
          <div className="flex max-h-[620px] flex-col gap-5 overflow-y-auto pr-1">
            <p className="font-display text-[18px] font-semibold">{title}</p>
            {visible.map((q) => (
              <QuestionField key={q.id} q={q} value={preview[q.id]} onChange={(v) => setPreview((p) => ({ ...p, [q.id]: v }))} preview />
            ))}
            {visible.length === 0 && <p className="text-[14px] text-eri-grey-10">Add a question to preview it.</p>}
          </div>
        </div>
      </aside>
    </div>
  );
}

function QuestionEditor({ q, all, onChange, onRemove, onRename }: {
  q: Question;
  all: Question[];
  onChange: (p: Partial<Question>) => void;
  onRemove: () => void;
  onRename: (label: string) => void;
}) {
  const choice = q.type === "single" || q.type === "multi";
  const numeric = q.type === "number" || q.type === "price";
  const parents = all.filter((x) => x.id !== q.id && x.type === "single");
  const parent = parents.find((p) => p.id === q.showIf?.question);
  return (
    <div className="mt-4 grid gap-3 border-t border-eri-grey-4 pt-4">
      <div className="grid gap-1.5">
        <label className="text-[13px] font-semibold" htmlFor={`l-${q.id}`}>Question</label>
        <input id={`l-${q.id}`} className={field} value={q.label} onChange={(e) => onRename(e.target.value)} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <label className="text-[13px] font-semibold" htmlFor={`t-${q.id}`}>Answer type</label>
          <select id={`t-${q.id}`} className={field} value={q.type} onChange={(e) => {
            const type = e.target.value as QuestionType;
            onChange({ type, options: type === "single" || type === "multi" ? q.options ?? ["Option 1", "Option 2"] : undefined });
          }}>
            {types.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <label className="flex items-center gap-2 self-end pb-2.5 text-[14px]">
          <input type="checkbox" checked={Boolean(q.required)} onChange={(e) => onChange({ required: e.target.checked })} className="h-4 w-4 accent-[var(--eri-color-ink)]" />
          Required
        </label>
      </div>
      <div className="grid gap-1.5">
        <label className="text-[13px] font-semibold" htmlFor={`h-${q.id}`}>Note for the agent (optional)</label>
        <input id={`h-${q.id}`} className={field} value={q.help ?? ""} onChange={(e) => onChange({ help: e.target.value || undefined })} />
      </div>
      {choice && (
        <div className="grid gap-1.5">
          <label className="text-[13px] font-semibold" htmlFor={`o-${q.id}`}>Options, one per line</label>
          <textarea id={`o-${q.id}`} rows={Math.min(8, (q.options?.length ?? 2) + 1)} className={`${field} py-2`} value={(q.options ?? []).join("\n")} onChange={(e) => onChange({ options: e.target.value.split("\n") })} />
        </div>
      )}
      {numeric && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <label className="text-[13px] font-semibold" htmlFor={`mn-${q.id}`}>Lowest believable answer</label>
            <input id={`mn-${q.id}`} type="number" className={field} value={q.min ?? ""} onChange={(e) => onChange({ min: e.target.value === "" ? undefined : Number(e.target.value) })} />
          </div>
          <div className="grid gap-1.5">
            <label className="text-[13px] font-semibold" htmlFor={`mx-${q.id}`}>Highest believable answer</label>
            <input id={`mx-${q.id}`} type="number" className={field} value={q.max ?? ""} onChange={(e) => onChange({ max: e.target.value === "" ? undefined : Number(e.target.value) })} />
          </div>
          <p className="text-[12px] text-eri-grey-10 sm:col-span-2">Answers outside this range are flagged for review, not blocked.</p>
        </div>
      )}
      {q.type === "scale" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <input aria-label="Label for 1" className={field} placeholder="Label for 1" value={q.low ?? ""} onChange={(e) => onChange({ low: e.target.value || undefined })} />
          <input aria-label="Label for 5" className={field} placeholder="Label for 5" value={q.high ?? ""} onChange={(e) => onChange({ high: e.target.value || undefined })} />
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <label className="text-[13px] font-semibold" htmlFor={`si-${q.id}`}>Only ask if</label>
          <select id={`si-${q.id}`} className={field} value={q.showIf?.question ?? ""} onChange={(e) => {
            const p = parents.find((x) => x.id === e.target.value);
            onChange({ showIf: p ? { question: p.id, equals: p.options?.[0] ?? "" } : undefined });
          }}>
            <option value="">Always ask</option>
            {parents.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </div>
        {parent && (
          <div className="grid gap-1.5">
            <label className="text-[13px] font-semibold" htmlFor={`se-${q.id}`}>is answered</label>
            <select id={`se-${q.id}`} className={field} value={q.showIf?.equals ?? ""} onChange={(e) => onChange({ showIf: { question: parent.id, equals: e.target.value } })}>
              {(parent.options ?? []).map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        )}
      </div>
      <div className="flex justify-end">
        <button type="button" onClick={onRemove} className={btn.quiet}>Remove question</button>
      </div>
    </div>
  );
}
