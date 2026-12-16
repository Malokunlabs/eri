import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AGENT_FIELDS, currentCard, lagosTime, requireEriAdmin, RESULT_LABEL, type CheckRow, type EriAgent, type ReportRow } from "@/features/agent-check/admin";
import { AgentControls } from "@/features/agent-check/agent-controls";
import { AgentForm } from "@/features/agent-check/agent-form";
import { StatusPill } from "@/features/agent-check/status-pill";
import { StudioShell } from "@/features/studio/shell";
import { btn, Card, PageTitle } from "@/features/studio/ui";

export const metadata: Metadata = { title: "Eri agent" };

export default async function AgentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireEriAdmin();
  const [{ data: row }, { data: checks }, { data: reports }] = await Promise.all([
    supabase.from("agents").select(AGENT_FIELDS).eq("id", id).eq("source", "eri").maybeSingle(),
    supabase.from("check_log").select("*").eq("agent_id", id).order("at", { ascending: false }).limit(50),
    supabase.from("check_reports").select("*").eq("agent_id", id).order("at", { ascending: false }).limit(50),
  ]);
  if (!row) redirect("/studio/agents");
  const agent = row as unknown as EriAgent;
  const card = currentCard(agent);
  const old = agent.cards.filter((c) => c.lost_at).sort((a, b) => b.version - a.version);

  return (
    <StudioShell admin>
      <Link href="/studio/agents" className="text-[14px] font-semibold text-eri-grey-11">← All agents</Link>
      <div className="mt-3"><PageTitle kicker="Eri agent" title={agent.name} actions={<StatusPill status={agent.card_status} />} /></div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <Card className="p-5"><AgentForm agent={agent} workspaces={[]} /></Card>
        <Card className="flex flex-col gap-4 p-5">
          <div>
            <p className="text-[13px] text-eri-grey-10">Current card</p>
            <p className="mt-1 font-mono text-[24px] font-semibold tracking-wider">{card ? card.code : "None issued"}</p>
            {card && <p className="text-[13px] text-eri-grey-10">Version {card.version}, issued {lagosTime(card.issued_at)}</p>}
          </div>
          {card && <Link href={`/studio/agents/${agent.id}/card`} className={btn.secondary}>Open printable card</Link>}
          <div className="rounded-[12px] bg-eri-grey-2 p-3 text-[13px]">
            <p className="font-semibold">Field app and today&apos;s words</p>
            {agent.status === "active" ? (
              <p className="mt-1 text-eri-grey-11">Connected. Today&apos;s words show in their field app, even offline.</p>
            ) : (
              <>
                <p className="mt-1 text-eri-grey-11">Send this private link to the agent and have them open it once on their phone. Without it they cannot show today&apos;s words.</p>
                <p className="mt-2 font-mono text-[12px] break-all select-all">https://www.useeri.com/f/join/{agent.invite_token}</p>
              </>
            )}
          </div>
          <AgentControls id={agent.id} status={agent.card_status} hasCard={Boolean(card)} />
          {old.length > 0 && (
            <p className="text-[13px] text-eri-grey-10">Old cards, no longer valid: {old.map((c) => c.code).join(", ")}</p>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-[17px] font-semibold">Recent checks</h2>
          <ul className="mt-3 divide-y divide-eri-grey-5 text-[14px]">
            {((checks ?? []) as CheckRow[]).map((c) => (
              <li key={c.id} className="flex justify-between gap-3 py-2">
                <span>{lagosTime(c.at)} · {c.via === "qr" ? "QR" : "typed"}{c.lat != null ? ` · near ${c.lat}, ${c.lng}` : ""}</span>
                <span className="font-semibold">{RESULT_LABEL[c.result]}</span>
              </li>
            ))}
            {!checks?.length && <li className="py-2 text-eri-grey-10">No checks yet.</li>}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="text-[17px] font-semibold">Reports</h2>
          <ul className="mt-3 divide-y divide-eri-grey-5 text-[14px]">
            {((reports ?? []) as ReportRow[]).map((r) => (
              <li key={r.id} className="py-2">
                <p className="text-eri-grey-10">{lagosTime(r.at)} · card {r.code}{r.phone ? ` · call back ${r.phone}` : ""}</p>
                <p className="mt-1">{r.message ?? "(no message)"}</p>
              </li>
            ))}
            {!reports?.length && <li className="py-2 text-eri-grey-10">No reports.</li>}
          </ul>
        </Card>
      </div>
    </StudioShell>
  );
}
