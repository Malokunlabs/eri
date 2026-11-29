import Link from "next/link";

import { AutoRefresh } from "@/features/studio/auto-refresh";
import { placeName } from "@/features/studio/report-data";
import { loadStudy } from "@/features/studio/server";
import type { Agent, Interview, Place } from "@/features/studio/types";
import { btn, Card, Empty, Meter, ReviewBadge } from "@/features/studio/ui";

const flagLabel: Record<string, string> = {
  speeding: "Too fast",
  straight_lining: "Same answer every time",
  gps_outside: "Outside the place",
  gps_missing: "No location",
  duplicate_photo: "Reused photo",
  price_out_of_range: "Unusual number",
  duplicate_respondent: "Same respondent twice",
  missing_evidence: "Missing photo",
};

export default async function LivePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, study, workspace } = await loadStudy(id);
  const [{ data: places }, { data: interviews }, { data: agents }, { data: flags }] = await Promise.all([
    supabase.from("places").select("*").eq("study_id", id).order("created_at"),
    supabase.from("interviews").select("id, place_id, agent_id, status, flag_count, ended_at, synced_at").eq("study_id", id).order("ended_at", { ascending: false }),
    supabase.from("agents").select("id, name").eq("workspace_id", workspace.id),
    supabase.from("flags").select("kind").eq("study_id", id),
  ]);
  const ivs = (interviews ?? []) as Pick<Interview, "id" | "place_id" | "agent_id" | "status" | "flag_count" | "ended_at" | "synced_at">[];
  const ps = (places ?? []) as Place[];
  const names = new Map(((agents ?? []) as Pick<Agent, "id" | "name">[]).map((a) => [a.id, a.name]));
  const counted = ivs.filter((i) => i.status !== "rejected");
  const total = ps.reduce((n, p) => n + p.quota, 0);
  const byAgent = new Map<string, number>();
  counted.forEach((i) => byAgent.set(i.agent_id, (byAgent.get(i.agent_id) ?? 0) + 1));
  const flagCounts = new Map<string, number>();
  (flags ?? []).forEach((f) => flagCounts.set(f.kind, (flagCounts.get(f.kind) ?? 0) + 1));
  const pending = ivs.filter((i) => i.status === "pending").length;

  if (study.status === "draft") {
    return <Empty title="Not live yet" body="Launch the study to send it to your field team. Progress shows here as interviews arrive." />;
  }

  return (
    <div className="flex flex-col gap-6">
      <AutoRefresh />
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-[13px] text-eri-grey-10">Interviews in</p>
          <p className="mt-1 font-display text-[40px] leading-none font-semibold">{counted.length}<span className="text-[20px] text-eri-grey-10"> / {total}</span></p>
          <div className="mt-3"><Meter value={counted.length} max={total} /></div>
        </Card>
        <Card className="p-5">
          <p className="text-[13px] text-eri-grey-10">Waiting for review</p>
          <p className="mt-1 font-display text-[40px] leading-none font-semibold">{pending}</p>
          {pending > 0 && <Link href={`/studio/s/${id}/review`} className={`${btn.secondary} mt-3`}>Review now</Link>}
        </Card>
        <Card className="p-5">
          <p className="text-[13px] text-eri-grey-10">Automatic flags</p>
          <ul className="mt-2 flex flex-col gap-1 text-[14px]">
            {Array.from(flagCounts).map(([k, n]) => <li key={k} className="flex justify-between"><span>{flagLabel[k] ?? k}</span><span className="font-semibold">{n}</span></li>)}
            {flagCounts.size === 0 && <li className="text-eri-grey-10">None so far</li>}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-display text-[20px] font-semibold">By place</h2>
          <ul className="mt-4 flex flex-col gap-4">
            {ps.map((p) => {
              const n = counted.filter((i) => i.place_id === p.id).length;
              return (
                <li key={p.id}>
                  <div className="mb-1.5 flex justify-between text-[14px]"><span className="font-semibold">{placeName(p)}<span className="font-normal text-eri-grey-10">, {p.state}</span></span><span>{n} / {p.quota}</span></div>
                  <Meter value={n} max={p.quota} />
                </li>
              );
            })}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="font-display text-[20px] font-semibold">By agent</h2>
          <ul className="mt-4 flex flex-col gap-2 text-[14px]">
            {Array.from(byAgent).sort((a, b) => b[1] - a[1]).map(([a, n]) => <li key={a} className="flex justify-between"><span>{names.get(a) ?? "Agent"}</span><span className="font-semibold">{n}</span></li>)}
            {byAgent.size === 0 && <li className="text-eri-grey-10">No interviews yet. Agents see the study as soon as they open their link.</li>}
          </ul>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="font-display text-[20px] font-semibold">Latest interviews</h2>
        <ul className="mt-3 divide-y divide-eri-grey-4">
          {ivs.slice(0, 12).map((i) => (
            <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[14px]">
              <span>{names.get(i.agent_id) ?? "Agent"} · {placeName(ps.find((p) => p.id === i.place_id) ?? { market: "", area: "", state: "" })}</span>
              <span className="flex items-center gap-2 text-eri-grey-10">
                {new Date(i.ended_at).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}
                {i.flag_count > 0 && <span className="rounded-full bg-eri-amber-tint px-2 py-0.5 text-[12px] font-semibold text-eri-amber">{i.flag_count} flag{i.flag_count > 1 ? "s" : ""}</span>}
                <ReviewBadge status={i.status} />
              </span>
            </li>
          ))}
          {ivs.length === 0 && <li className="py-3 text-[14px] text-eri-grey-10">Nothing yet. This page refreshes itself every 30 seconds.</li>}
        </ul>
      </Card>
    </div>
  );
}
