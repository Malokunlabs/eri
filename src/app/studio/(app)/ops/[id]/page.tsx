import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ALERT_LABEL, daysAgo, lagosTime, requireEriAdmin, type AlertRow } from "@/features/agent-check/admin";
import { CLOSE_GATES, PRE_GATES, STAGE_LABEL, VALUE_LABEL, type Gate, type Gig, type Value } from "@/features/ops/model";
import { AddValue, AgentsPanel, GateRow, IssuesAndStudy, StageButtons } from "@/features/ops/gig-panels";
import { agentReady, agentStates, column } from "@/features/ops/server";
import { StudioShell } from "@/features/studio/shell";
import { Card, PageTitle } from "@/features/studio/ui";

export const metadata: Metadata = { title: "Gig" };

export default async function GigPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireEriAdmin();
  const [{ data: row }, { data: gateRows }, { data: links }, { data: valueRows }, { data: eriAgents }, { data: studyRows }] = await Promise.all([
    supabase.from("ops_gigs").select("*").eq("id", id).maybeSingle(),
    supabase.from("ops_gates").select("*").eq("gig_id", id),
    supabase.from("ops_gig_agents").select("agent_id").eq("gig_id", id),
    supabase.from("ops_values").select("*").eq("gig_id", id).order("added_at", { ascending: false }),
    supabase.from("agents").select("id, name").eq("source", "eri").neq("status", "removed").order("name"),
    supabase.from("studies").select("id, title").order("created_at", { ascending: false }).limit(200),
  ]);
  if (!row) redirect("/studio/ops");
  const gig = row as Gig;
  const gates = (gateRows ?? []) as Gate[];
  const ids = (links ?? []).map((l) => l.agent_id as string);
  const states = await agentStates(supabase, ids);
  const agents = ids.flatMap((a) => states.get(a) ?? []);
  const col = column(gig, gates, agents);
  const values = (valueRows ?? []) as Value[];

  const [{ data: alertRows }, { data: interviews }] = await Promise.all([
    ids.length ? supabase.from("check_alerts").select("*").in("agent_id", ids).gte("at", daysAgo(30)).order("at", { ascending: false }) : Promise.resolve({ data: [] }),
    gig.study_id ? supabase.from("interviews").select("status, flag_count").eq("study_id", gig.study_id) : Promise.resolve({ data: [] }),
  ]);
  const alerts = (alertRows ?? []) as AlertRow[];
  const iv = (interviews ?? []) as { status: string; flag_count: number }[];
  const totals = (Object.keys(VALUE_LABEL) as (keyof typeof VALUE_LABEL)[])
    .map((k) => [k, values.filter((v) => v.kind === k).reduce((n, v) => n + v.qty, 0)] as const)
    .filter(([, n]) => n > 0);

  return (
    <StudioShell admin>
      <Link href="/studio/ops" className="text-[14px] font-semibold text-eri-grey-11">← Ops desk</Link>
      <div className="mt-3">
        <PageTitle kicker={`${gig.ref} · ${STAGE_LABEL[col]}`} title={gig.title} />
      </div>
      <p className="mt-2 text-[14px] text-eri-grey-11">
        {[gig.client, gig.programme_ref, gig.round_ref, gig.gig_type, gig.place, gig.spots != null ? `${gig.spots} spots` : "", gig.owner && `Owner: ${gig.owner}`].filter(Boolean).join(" · ")}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-6">
          <Card className="p-5">
            <h2 className="text-[17px] font-semibold">Before any agent goes out</h2>
            <ul className="mt-1 divide-y divide-eri-grey-5">
              {PRE_GATES.map((g) => <GateRow key={g.key} gigId={gig.id} gate={g.key} label={g.label} help={g.help} done={gates.find((x) => x.gate === g.key)} />)}
            </ul>
          </Card>

          <Card className="p-5">
            <h2 className="text-[17px] font-semibold">Agents: {agents.filter(agentReady).length} of {agents.length} card-checked</h2>
            <p className="mt-1 text-[13px] text-eri-grey-10">Worked out live from each agent&apos;s card, field app and checks. It cannot be ticked by hand.</p>
            <div className="mt-2"><AgentsPanel gigId={gig.id} agents={agents} options={(eriAgents ?? []).filter((a) => !ids.includes(a.id as string)) as { id: string; name: string }[]} /></div>
          </Card>

          <Card className="p-5">
            <h2 className="text-[17px] font-semibold">Live</h2>
            {gig.study_id ? (
              <p className="mt-2 text-[14px]">
                {iv.length} interviews in · {iv.filter((i) => i.status === "accepted").length} accepted · {iv.filter((i) => i.flag_count > 0).length} flagged ·{" "}
                <Link href={`/studio/s/${gig.study_id}/review`} className="font-semibold underline">Review queue</Link>
              </p>
            ) : (
              <p className="mt-2 text-[14px] text-eri-grey-10">Link a Studio study on the right to see interviews and flags here.</p>
            )}
            <h3 className="mt-4 text-[14px] font-semibold">Check alerts on this gig&apos;s agents (30 days)</h3>
            <ul className="mt-1 divide-y divide-eri-grey-5 text-[14px]">
              {alerts.map((a) => (
                <li key={a.id} className="py-2"><span className="font-semibold text-eri-reject">{ALERT_LABEL[a.kind]}</span> · {lagosTime(a.at)} · <span className="font-mono">{a.code}</span></li>
              ))}
              {!alerts.length && <li className="py-2 text-eri-grey-10">None.</li>}
            </ul>
          </Card>

          <Card className="p-5">
            <h2 className="text-[17px] font-semibold">Close</h2>
            <ul className="mt-1 divide-y divide-eri-grey-5">
              {CLOSE_GATES.map((g) => <GateRow key={g.key} gigId={gig.id} gate={g.key} label={g.label} help={g.help} done={gates.find((x) => x.gate === g.key)} />)}
            </ul>
          </Card>

          <Card className="p-5">
            <h2 className="text-[17px] font-semibold">Value loop: what this gig gave back</h2>
            {totals.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {totals.map(([k, n]) => <span key={k} className="rounded-full bg-eri-grey-3 px-3 py-1 text-[13px]"><b>{n}</b> {VALUE_LABEL[k]}</span>)}
              </div>
            )}
            <AddValue gigId={gig.id} />
            <ul className="mt-3 divide-y divide-eri-grey-5 text-[14px]">
              {values.map((v) => <li key={v.id} className="py-2">{v.qty} · {VALUE_LABEL[v.kind]}{v.note ? ` · ${v.note}` : ""} <span className="text-eri-grey-10">· {lagosTime(v.added_at)}</span></li>)}
            </ul>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card className="p-5"><StageButtons gig={gig} ready={col === "ready"} gatesTicked={gates.length} /></Card>
          <Card className="p-5"><IssuesAndStudy gigId={gig.id} issues={gig.issues} studyId={gig.study_id} studies={(studyRows ?? []) as { id: string; title: string }[]} /></Card>
        </div>
      </div>
    </StudioShell>
  );
}
