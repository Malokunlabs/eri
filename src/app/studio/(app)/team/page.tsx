import type { Metadata } from "next";

import { requireWorkspace } from "@/features/studio/server";
import { StudioShell } from "@/features/studio/shell";
import { TeamManager } from "@/features/studio/team-manager";
import type { Agent } from "@/features/studio/types";
import { PageTitle } from "@/features/studio/ui";

export const metadata: Metadata = { title: "Field team" };

export default async function TeamPage() {
  const { supabase, workspace, user } = await requireWorkspace();
  const [{ data: agents }, { data: members }, { data: invites }, { data: done }] = await Promise.all([
    supabase.from("agents").select("*").eq("workspace_id", workspace.id).neq("status", "removed").order("created_at"),
    supabase.from("members").select("user_id, role, email").eq("workspace_id", workspace.id),
    workspace.role === "owner" ? supabase.from("member_invites").select("email, role").eq("workspace_id", workspace.id) : Promise.resolve({ data: [] }),
    supabase.from("interviews").select("agent_id, status"),
  ]);
  const tally: Record<string, { accepted: number; total: number }> = {};
  (done ?? []).forEach((i) => {
    tally[i.agent_id] ??= { accepted: 0, total: 0 };
    tally[i.agent_id].total += 1;
    if (i.status === "accepted") tally[i.agent_id].accepted += 1;
  });
  return (
    <StudioShell workspace={workspace.name} plan={workspace.plan}>
      <PageTitle kicker={workspace.name} title="Field team" />
      <p className="mt-3 max-w-[64ch] text-[15px] text-eri-grey-11">
        Your agents join from a private link on their own phone. No app store, no password. Each one gets a badge any respondent can check at useeri.com/check.
      </p>
      <TeamManager
        workspaceId={workspace.id}
        role={workspace.role}
        me={user.id}
        agents={(agents ?? []) as Agent[]}
        members={(members ?? []) as { user_id: string; role: string; email: string | null }[]}
        invites={(invites ?? []) as { email: string; role: string }[]}
        tally={tally}
      />
    </StudioShell>
  );
}
