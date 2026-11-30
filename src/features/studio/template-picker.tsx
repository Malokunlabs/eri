"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { matchBrief, titleFromBrief } from "@/features/studio/brief-match";
import { templates } from "@/features/studio/templates";
import type { Template } from "@/features/studio/types";
import { btn, Card, field, Notice } from "@/features/studio/ui";
import { supabaseBrowser } from "@/lib/supabase/client";

const typeLabel: Record<string, string> = {
  photo: "photo",
  audio: "audio",
  price: "price",
  scale: "rating",
};

export function TemplatePicker({ workspaceId, canEdit }: { workspaceId: string; canEdit: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [brief, setBrief] = useState("");
  const match = brief.trim().length > 12 ? matchBrief(brief) : null;

  async function create(t: Template | null, fromBrief = false) {
    setBusy(t?.key ?? "blank");
    setError("");
    const { data, error } = await supabaseBrowser()
      .from("studies")
      .insert({
        workspace_id: workspaceId,
        title: fromBrief ? titleFromBrief(brief) : t?.defaultTitle ?? "Untitled study",
        question: fromBrief ? brief.trim() : t?.defaultQuestion ?? "",
        template_key: t?.key ?? null,
        instrument: { questions: t?.questions ?? [] },
        consent_text: t?.consent ?? "",
        min_minutes: t?.minMinutes ?? 3,
      })
      .select("id")
      .single();
    if (error || !data) {
      setBusy(null);
      setError(error?.message ?? "Could not create the study.");
      return;
    }
    router.push(`/studio/s/${data.id}`);
  }

  return (
    <div className="mt-8">
      {!canEdit && <Notice>Reviewers can check answers but cannot create studies. Ask an owner for editor access.</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
      {canEdit && (
        <Card className="p-5">
          <label htmlFor="brief" className="font-display text-[22px] font-semibold">What do you need to know?</label>
          <p className="mt-1 text-[14px] text-eri-grey-11">Write it the way you would say it to a colleague. Studio starts you from the closest tested template.</p>
          <textarea id="brief" rows={2} maxLength={400} value={brief} onChange={(e) => setBrief(e.target.value)} className={`${field} mt-3 py-2.5 text-[16px]`} placeholder="Why do traders in Computer Village keep two POS terminals?" />
          {brief.trim().length > 12 && (
            match ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-eri-proof-tint p-3">
                <p className="text-[14px]">
                  Closest template: <strong>{match.template.name}</strong>
                  <span className="text-eri-grey-11"> · matched on {match.hits.slice(0, 3).map((h) => `"${h}"`).join(", ")}</span>
                </p>
                <button type="button" disabled={busy !== null} onClick={() => create(match.template, true)} className={btn.primary}>
                  {busy === match.template.key ? "Setting up" : "Start from this"}
                </button>
              </div>
            ) : (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-eri-grey-2 p-3">
                <p className="text-[14px] text-eri-grey-11">No close template. Start blank with your question, or pick one below.</p>
                <button type="button" disabled={busy !== null} onClick={() => create(null, true)} className={btn.secondary}>Start blank</button>
              </div>
            )
          )}
        </Card>
      )}
      <p className="mt-8 text-[13px] font-semibold text-eri-grey-10">Or pick a template</p>
      <ul className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {templates.map((t) => {
          const evidence = Array.from(new Set(t.questions.map((q) => typeLabel[q.type]).filter(Boolean)));
          return (
            <li key={t.key}>
              <Card className="flex h-full flex-col p-5">
                <p className="text-[12px] font-medium text-eri-grey-10">{t.forWho}</p>
                <h2 className="mt-1 font-display text-[24px] leading-tight font-semibold">{t.name}</h2>
                <p className="mt-2 text-[14px] leading-relaxed text-eri-grey-11">{t.summary}</p>
                <div className="mt-4 rounded-[12px] bg-eri-grey-2 p-3 text-[13px]">
                  <p className="font-semibold text-eri-ink">&ldquo;{t.example.ask}&rdquo;</p>
                  <p className="mt-0.5 text-eri-grey-10">{t.example.where}</p>
                </div>
                <p className="mt-3 mb-5 text-[13px] text-eri-grey-10">
                  {t.questions.length} questions · about {t.minMinutes + 2} minutes · captures {evidence.join(", ")}
                </p>
                <button type="button" disabled={!canEdit || busy !== null} onClick={() => create(t)} className={`${btn.primary} mt-auto`}>
                  {busy === t.key ? "Setting up" : "Use this template"}
                </button>
              </Card>
            </li>
          );
        })}
        <li>
          <Card className="flex h-full flex-col border-dashed p-5">
            <p className="text-[12px] font-medium text-eri-grey-10">For anything else</p>
            <h2 className="mt-1 font-display text-[24px] leading-tight font-semibold">Blank study</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-eri-grey-11">Write your own questions from scratch. You still get consent, location, quality checks and grades.</p>
            <button type="button" disabled={!canEdit || busy !== null} onClick={() => create(null)} className={`${btn.secondary} mt-auto`}>
              {busy === "blank" ? "Setting up" : "Start blank"}
            </button>
          </Card>
        </li>
      </ul>
    </div>
  );
}
