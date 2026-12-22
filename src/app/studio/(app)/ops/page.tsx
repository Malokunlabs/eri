import type { Metadata } from "next";
import Link from "next/link";

import { requireEriAdmin } from "@/features/agent-check/admin";
import { PRE_GATES, STAGE_LABEL, type Gate, type Gig } from "@/features/ops/model";
import { NewGig } from "@/features/ops/new-gig";
import { agentStates, column, preGatesDone } from "@/features/ops/server";
import { StudioShell } from "@/features/studio/shell";
import { Card, PageTitle } from "@/features/studio/ui";

export const metadata: Metadata = { title: "Ops desk" };

const COLUMNS = ["setup", "ready", "live", "closed"] as const;

export default async function OpsBoard() {
  const { supabase } = await requireEriAdmin();
  const [{ data: gigRows }, { data: gateRows }, { data: links }] = await Promise.all([
    supabase.from("ops_gigs").select("*").order("created_at", { ascending: false }).limit(300),
    supabase.from("ops_gates").select("gig_id, gate"),
    supabase.from("ops_gig_agents").select("gig_id, agent_id"),
  ]);
  const gigs = (gigRows ?? []) as Gig[];
  const gates = (gateRows ?? []) as Pick<Gate, "gig_id" | "gate">[];
  const states = await agentStates(supabase, [...new Set((links ?? []).map((l) => l.agent_id as string))]);
  const rows = gigs.map((g) => {
    const gGates = gates.filter((x) => x.gig_id === g.id);
    const agents = (links ?? []).filter((l) => l.gig_id === g.id).flatMap((l) => states.get(l.agent_id as string) ?? []);
    return { g, col: column(g, gGates, agents), done: preGatesDone(gGates), agents };
  });

  return (
    <StudioShell admin>
      <PageTitle kicker="Eri operations" title="Ops desk" />
      <p className="mt-3 max-w-[70ch] text-[15px] text-eri-grey-11">
        Every gig is logged here. No agent goes out in Eri&apos;s name, or a client&apos;s, until all five gates are done and every agent on the gig is card-checked.
      </p>

      <Card className="mt-6 p-5">
        <h2 className="mb-4 text-[17px] font-semibold">Log a new gig</h2>
        <NewGig />
      </Card>

      <div className="mt-6 grid gap-4 lg:grid-cols-4">
        {COLUMNS.map((c) => (
          <div key={c} className="rounded-[18px] bg-eri-grey-2 p-3">
            <p className="px-1 pb-2 text-[13px] font-semibold text-eri-grey-11">{STAGE_LABEL[c]} · {rows.filter((r) => r.col === c).length}</p>
            <div className="flex flex-col gap-2">
              {rows.filter((r) => r.col === c).map(({ g, done, agents }) => (
                <Link key={g.id} href={`/studio/ops/${g.id}`} className="rounded-[14px] border border-eri-grey-5 bg-eri-white p-3 hover:border-eri-grey-9">
                  <p className="font-mono text-[12px] text-eri-grey-10">{g.ref}</p>
                  <p className="mt-0.5 text-[14px] font-semibold leading-snug">{g.title}</p>
                  <p className="mt-1 text-[12px] text-eri-grey-10">{[g.client, g.place].filter(Boolean).join(" · ")}</p>
                  {g.stage === "setup" && (
                    <p className="mt-2 text-[12px] text-eri-grey-11">{done}/{PRE_GATES.length} gates · {agents.filter((a) => a.cardActive && a.appConnected && a.checked).length}/{agents.length} agents ready</p>
                  )}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
      {rows.some((r) => r.col === "cancelled") && (
        <p className="mt-4 text-[13px] text-eri-grey-10">
          Cancelled:{" "}
          {rows.filter((r) => r.col === "cancelled").map(({ g }, i) => (
            <span key={g.id}>{i > 0 && " · "}<Link href={`/studio/ops/${g.id}`} className="underline">{g.ref}</Link></span>
          ))}
        </p>
      )}
    </StudioShell>
  );
}
