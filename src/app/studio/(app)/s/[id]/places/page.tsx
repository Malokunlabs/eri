import { PlacesTeam } from "@/features/studio/places-team";
import { loadStudy } from "@/features/studio/server";
import type { Agent, Assignment, Place } from "@/features/studio/types";

export default async function PlacesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, study, workspace } = await loadStudy(id);
  const [{ data: places }, { data: agents }, { data: assignments }] = await Promise.all([
    supabase.from("places").select("*").eq("study_id", id).order("created_at"),
    supabase.from("agents").select("*").eq("workspace_id", workspace.id).neq("status", "removed").order("created_at"),
    supabase.from("assignments").select("*").eq("study_id", id),
  ]);
  return (
    <PlacesTeam
      study={study}
      places={(places ?? []) as Place[]}
      agents={(agents ?? []) as Agent[]}
      assignments={(assignments ?? []) as Assignment[]}
      canEdit={workspace.role !== "reviewer"}
    />
  );
}
