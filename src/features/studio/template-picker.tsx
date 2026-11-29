"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { templates } from "@/features/studio/templates";
import type { Template } from "@/features/studio/types";
import { btn, Card, Notice } from "@/features/studio/ui";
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

  async function create(t: Template | null) {
    setBusy(t?.key ?? "blank");
    setError("");
    const { data, error } = await supabaseBrowser()
      .from("studies")
      .insert({
        workspace_id: workspaceId,
        title: t?.defaultTitle ?? "Untitled study",
        question: t?.defaultQuestion ?? "",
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
      <ul className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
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
