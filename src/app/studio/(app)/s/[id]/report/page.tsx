import { ReportStudio } from "@/features/studio/report-studio";
import { loadStudy } from "@/features/studio/server";
import type { Interview, Place } from "@/features/studio/types";

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, study, workspace } = await loadStudy(id);
  const [{ data: places }, { data: interviews }, { data: evidence }, { data: report }, { data: agents }] = await Promise.all([
    supabase.from("places").select("*").eq("study_id", id),
    supabase.from("interviews").select("id, place_id, agent_id, status, answers, ended_at, flag_count").eq("study_id", id),
    supabase.from("evidence").select("interview_id, question_id, kind").eq("study_id", id),
    supabase.from("reports").select("*").eq("study_id", id).maybeSingle(),
    supabase.from("agents").select("id, name").eq("workspace_id", workspace.id),
  ]);
  const ev = evidence ?? [];
  const names = new Map((agents ?? []).map((a) => [a.id, a.name as string]));
  const rows = ((interviews ?? []) as Pick<Interview, "id" | "place_id" | "agent_id" | "status" | "answers" | "ended_at" | "flag_count">[]).map((i) => ({
    ...i,
    agent: names.get(i.agent_id) ?? "",
    evidence: ev.filter((e) => e.interview_id === i.id).map((e) => ({ question_id: e.question_id, kind: e.kind })),
  }));
  return (
    <ReportStudio
      study={study}
      places={(places ?? []) as Place[]}
      interviews={rows}
      initial={{ headline: report?.headline ?? "", summary: report?.summary ?? "", shareToken: report?.share_token ?? null }}
      workspace={workspace.name}
      canEdit={workspace.role !== "reviewer"}
      plan={workspace.plan}
    />
  );
}
