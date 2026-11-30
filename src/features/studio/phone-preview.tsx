"use client";

import { useState } from "react";

import { QuestionField } from "@/features/studio/question-field";
import type { Question } from "@/features/studio/types";

// A live, tappable phone showing the field app, for the public Studio page.
export function PhonePreview({ questions, title, place }: { questions: Question[]; title: string; place: string }) {
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  return (
    <div className="mx-auto w-full max-w-[320px] rounded-[38px] border-[10px] border-eri-ink bg-eri-paper shadow-[0_30px_80px_rgb(33_31_28/22%)]">
      <div className="flex items-center justify-between border-b border-eri-grey-5 px-4 py-3">
        <span className="font-display text-[15px] font-semibold">Eri <span className="font-sans text-[11px] text-eri-grey-10">Field</span></span>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-eri-amber">
          <span className="h-1.5 w-1.5 rounded-full bg-eri-amber" /> Offline, saving to phone
        </span>
      </div>
      <div className="flex flex-col gap-5 p-4">
        <div>
          <p className="font-display text-[18px] leading-tight font-semibold">{title}</p>
          <p className="text-[12px] text-eri-grey-10">{place}</p>
        </div>
        {questions.map((q) => (
          <QuestionField key={q.id} q={q} value={answers[q.id]} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} preview />
        ))}
        <span className="inline-flex min-h-11 items-center justify-center rounded-[12px] bg-eri-ink text-[14px] font-semibold text-eri-paper">Save interview</span>
      </div>
    </div>
  );
}
