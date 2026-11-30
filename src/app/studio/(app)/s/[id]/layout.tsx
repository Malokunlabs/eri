import type { ReactNode } from "react";

import { loadStudy } from "@/features/studio/server";
import { StudioShell } from "@/features/studio/shell";
import { StudyHeader } from "@/features/studio/study-header";

export default async function StudyLayout({ children, params }: { children: ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, workspace, study } = await loadStudy(id);
  const [{ count: places }, { count: assigned }] = await Promise.all([
    supabase.from("places").select("id", { count: "exact", head: true }).eq("study_id", id),
    supabase.from("assignments").select("agent_id", { count: "exact", head: true }).eq("study_id", id),
  ]);
  return (
    <StudioShell workspace={workspace.name} plan={workspace.plan}>
      <StudyHeader
        study={study}
        canEdit={workspace.role !== "reviewer"}
        ready={{ questions: study.instrument.questions.length, places: places ?? 0, assigned: assigned ?? 0, consent: study.consent_text.trim().length > 0 }}
      />
      <div className="mt-8">{children}</div>
    </StudioShell>
  );
}
