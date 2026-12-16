import type { Metadata } from "next";
import Link from "next/link";

import { AGENT_FIELDS, currentCard, daysAgo, requireEriAdmin, type EriAgent } from "@/features/agent-check/admin";
import { AgentForm } from "@/features/agent-check/agent-form";
import { StatusPill } from "@/features/agent-check/status-pill";
import { StudioShell } from "@/features/studio/shell";
import { Card, Empty, PageTitle } from "@/features/studio/ui";

export const metadata: Metadata = { title: "Eri agents" };

export default async function AgentsPage() {
  const { supabase, workspaces } = await requireEriAdmin();
  const since = daysAgo(30);
  const [{ data: rows }, { data: checks }] = await Promise.all([
    supabase.from("agents").select(AGENT_FIELDS).eq("source", "eri").neq("status", "removed").order("created_at", { ascending: false }),
    supabase.from("check_log").select("agent_id").gte("at", since).not("agent_id", "is", null).limit(10000),
  ]);
  const agents = (rows ?? []) as unknown as EriAgent[];
  const count: Record<string, number> = {};
  (checks ?? []).forEach((c) => { count[c.agent_id as string] = (count[c.agent_id as string] ?? 0) + 1; });
  const manageable = workspaces.filter((w) => w.role !== "reviewer");

  return (
    <StudioShell admin>
      <PageTitle kicker="Eri agent programme" title="Eri agents" actions={<Link href="/studio/agents/checks" className="text-[14px] font-semibold underline">See all checks</Link>} />
      <p className="mt-3 max-w-[64ch] text-[15px] text-eri-grey-11">
        Each agent gets an ID card with a code and a QR code. Anyone can check it at useeri.com/check. Revoking an agent or reissuing a card stops the old card at once.
      </p>

      <Card className="mt-6 p-5">
        <h2 className="mb-4 text-[17px] font-semibold">Add an agent</h2>
        {manageable.length ? <AgentForm workspaces={manageable} /> : <p className="text-[14px] text-eri-grey-11">Create a Studio workspace first; Eri agents are kept in it.</p>}
      </Card>

      <div className="mt-6">
        {agents.length === 0 ? (
          <Empty title="No agents yet" body="Add your first agent above, then issue their card." />
        ) : (
          <Card className="divide-y divide-eri-grey-5">
            {agents.map((a) => {
              const card = currentCard(a);
              return (
                <Link key={a.id} href={`/studio/agents/${a.id}`} className="flex items-center gap-4 p-4 hover:bg-eri-grey-2">
                  {a.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- small data URI
                    <img src={a.photo} alt="" className="h-12 w-10 rounded-[8px] object-cover" />
                  ) : (
                    <span className="h-12 w-10 rounded-[8px] bg-eri-grey-4" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{a.name}</p>
                    <p className="truncate text-[13px] text-eri-grey-10">{a.home_market || "No market set"} · {card ? card.code : "No card yet"}</p>
                  </div>
                  <span className="hidden text-[13px] text-eri-grey-10 sm:inline">{count[a.id] ?? 0} checks, 30 days</span>
                  <StatusPill status={a.card_status} />
                </Link>
              );
            })}
          </Card>
        )}
      </div>
    </StudioShell>
  );
}
