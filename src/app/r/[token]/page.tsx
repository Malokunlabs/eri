import type { Metadata } from "next";
import { notFound } from "next/navigation";

import type { ReportInterview } from "@/features/studio/report-data";
import { ReportView } from "@/features/studio/report-view";
import type { Place, Question } from "@/features/studio/types";
import { Wordmark } from "@/features/studio/ui";
import { studioConfigured } from "@/lib/supabase/env";
import { supabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Shared report", robots: { index: false, follow: false } };

type Shared = {
  study: { title: string; question: string; instrument: { questions: Question[] }; launched_at: string | null; closed_at: string | null };
  workspace: string;
  report: { headline: string; summary: string };
  places: Place[];
  interviews: ReportInterview[];
};

export default async function SharedReport({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!studioConfigured || !/^[a-f0-9]{32,64}$/.test(token)) notFound();
  const { data } = await (await supabaseServer()).rpc("shared_report", { token });
  const r = data as Shared | null;
  if (!r) notFound();
  return (
    <div className="eri-app min-h-dvh bg-eri-paper text-eri-ink">
      <header className="mx-auto flex h-16 w-full max-w-[1040px] items-center justify-between px-4">
        <Wordmark href="/" />
        <span className="text-[13px] text-eri-grey-10">Shared report</span>
      </header>
      <main className="mx-auto w-full max-w-[1040px] px-4 pb-16">
        <p className="mb-2 text-[13px] text-eri-grey-10">{r.study.title}{r.study.launched_at && ` · fieldwork from ${new Date(r.study.launched_at).toLocaleDateString("en-NG", { dateStyle: "medium" })}`}</p>
        <ReportView questions={r.study.instrument.questions} places={r.places} interviews={r.interviews} headline={r.report.headline || r.study.question || r.study.title} summary={r.report.summary} workspace={r.workspace} />
        <p className="mt-10 text-center text-[13px] text-eri-grey-10">Made with <a href="/studio" className="font-semibold underline">Eri Studio</a>. Every number graded by the evidence behind it.</p>
      </main>
    </div>
  );
}
