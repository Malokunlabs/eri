import { ReviewQueue } from "@/features/studio/review-queue";
import { loadStudy } from "@/features/studio/server";
import type { Agent, Evidence, Flag, Interview, Place, Question } from "@/features/studio/types";

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, study, workspace } = await loadStudy(id);
  const [{ data: interviews }, { data: flags }, { data: evidence }, { data: agents }, { data: places }, { data: versions }, { data: checks }] = await Promise.all([
    supabase.from("interviews").select("*").eq("study_id", id).order("ended_at", { ascending: false }).limit(1000),
    supabase.from("flags").select("*").eq("study_id", id),
    supabase.from("evidence").select("*").eq("study_id", id),
    supabase.from("agents").select("id, name, badge_code").eq("workspace_id", workspace.id),
    supabase.from("places").select("*").eq("study_id", id),
    supabase.from("instrument_versions").select("version, instrument").eq("study_id", id),
    supabase.from("backchecks").select("*").eq("study_id", id),
  ]);
  const byVersion: Record<number, Question[]> = {};
  (versions ?? []).forEach((v) => (byVersion[v.version] = (v.instrument as { questions: Question[] }).questions));
  return (
    <ReviewQueue
      studyId={id}
      interviews={(interviews ?? []) as Interview[]}
      flags={(flags ?? []) as Flag[]}
      evidence={(evidence ?? []) as Evidence[]}
      agents={(agents ?? []) as Pick<Agent, "id" | "name" | "badge_code">[]}
      places={(places ?? []) as Place[]}
      questionsByVersion={byVersion}
      fallbackQuestions={study.instrument.questions}
      backchecks={(checks ?? []) as { id: string; interview_id: string; status: string; note: string }[]}
    />
  );
}
