import type { Metadata } from "next";
import Link from "next/link";

import { ALERT_LABEL, daysAgo, lagosTime, requireEriAdmin, RESULT_LABEL, type AlertRow, type CheckRow, type ReportRow } from "@/features/agent-check/admin";
import { StudioShell } from "@/features/studio/shell";
import { Card, PageTitle } from "@/features/studio/ui";

export const metadata: Metadata = { title: "Agent checks" };

const OK = new Set<CheckRow["result"]>(["active", "researcher"]);
const day = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date(iso));

function tally<T>(rows: T[], key: (r: T) => string) {
  const m = new Map<string, { all: number; failed: number }>();
  return { m, add: (r: T, failed: boolean) => { const k = key(r); const v = m.get(k) ?? { all: 0, failed: 0 }; v.all += 1; if (failed) v.failed += 1; m.set(k, v); } };
}

function Table({ title, rows }: { title: string; rows: [string, { all: number; failed: number }][] }) {
  return (
    <Card className="p-5">
      <h2 className="text-[17px] font-semibold">{title}</h2>
      <table className="mt-3 w-full text-[14px]">
        <thead><tr className="text-left text-[12px] text-eri-grey-10"><th className="py-1 font-medium">&nbsp;</th><th className="font-medium">Checks</th><th className="font-medium">Not valid</th></tr></thead>
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k} className="border-t border-eri-grey-5"><td className="py-1.5">{k}</td><td>{v.all}</td><td className={v.failed ? "font-semibold text-eri-reject" : ""}>{v.failed}</td></tr>
          ))}
          {!rows.length && <tr><td className="py-2 text-eri-grey-10" colSpan={3}>No checks yet.</td></tr>}
        </tbody>
      </table>
    </Card>
  );
}

export default async function ChecksPage() {
  const { supabase } = await requireEriAdmin();
  const since = daysAgo(30);
  const [{ data: logRows }, { data: agentRows }, { data: reportRows }, { data: alertRows }] = await Promise.all([
    supabase.from("check_log").select("*").gte("at", since).order("at", { ascending: false }).limit(5000),
    supabase.from("agents").select("id, name, home_market").eq("source", "eri"),
    supabase.from("check_reports").select("*").order("at", { ascending: false }).limit(100),
    supabase.from("check_alerts").select("*").order("at", { ascending: false }).limit(100),
  ]);
  const alerts = (alertRows ?? []) as AlertRow[];
  const log = (logRows ?? []) as CheckRow[];
  const reports = (reportRows ?? []) as ReportRow[];
  const agents = new Map((agentRows ?? []).map((a) => [a.id as string, a as { id: string; name: string; home_market: string }]));
  const name = (id: string | null) => (id ? agents.get(id)?.name ?? "Studio researcher" : "No agent (unknown code)");

  const byDay = tally(log, (c) => day(c.at));
  const byMarket = tally(log, (c) => (c.agent_id ? agents.get(c.agent_id)?.home_market || "Studio or no market" : "Unknown code"));
  const byAgent = tally(log, (c) => name(c.agent_id));
  log.forEach((c) => { const f = !OK.has(c.result); byDay.add(c, f); byMarket.add(c, f); byAgent.add(c, f); });
  const weekStart = daysAgo(7);
  const week = log.filter((c) => c.at > weekStart).length;
  const failed = log.filter((c) => !OK.has(c.result));
  const sorted = (m: Map<string, { all: number; failed: number }>) => [...m.entries()].sort((a, b) => b[1].all - a[1].all);

  return (
    <StudioShell admin>
      <PageTitle kicker="Eri agent programme" title="Checks" actions={<Link href="/studio/agents" className="text-[14px] font-semibold underline">All agents</Link>} />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[["Checks, 7 days", week], ["Checks, 30 days", log.length], ["Not valid, 30 days", failed.length], ["Reports", reports.length]].map(([k, v]) => (
          <Card key={k} className="p-4"><p className="text-[13px] text-eri-grey-10">{k}</p><p className="mt-1 font-display text-[30px] font-semibold">{v}</p></Card>
        ))}
      </div>

      <Card className="mt-6 p-5">
        <h2 className="text-[17px] font-semibold">Alerts</h2>
        <p className="mt-1 text-[13px] text-eri-grey-10">Each one is also emailed to Logor and Michael O.</p>
        <ul className="mt-3 divide-y divide-eri-grey-5 text-[14px]">
          {alerts.map((a) => (
            <li key={a.id} className="py-2">
              <p><span className="font-semibold text-eri-reject">{ALERT_LABEL[a.kind]}</span> · {lagosTime(a.at)} · <span className="font-mono">{a.code}</span> · {name(a.agent_id)}</p>
              <p className="mt-1 whitespace-pre-line text-eri-grey-11">{a.detail}</p>
            </li>
          ))}
          {!alerts.length && <li className="py-2 text-eri-grey-10">No alerts.</li>}
        </ul>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Table title="By day (Lagos)" rows={[...byDay.m.entries()].slice(0, 14)} />
        <Table title="By market" rows={sorted(byMarket.m)} />
        <Table title="By agent" rows={sorted(byAgent.m)} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-[17px] font-semibold">Checks that were not valid</h2>
          <ul className="mt-3 divide-y divide-eri-grey-5 text-[14px]">
            {failed.slice(0, 100).map((c) => (
              <li key={c.id} className="flex flex-wrap justify-between gap-2 py-2">
                <span>{lagosTime(c.at)} · <span className="font-mono">{c.code}</span> · {name(c.agent_id)}{c.lat != null ? ` · near ${c.lat}, ${c.lng}` : ""}</span>
                <span className="font-semibold text-eri-reject">{RESULT_LABEL[c.result]}</span>
              </li>
            ))}
            {!failed.length && <li className="py-2 text-eri-grey-10">None in the last 30 days.</li>}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="text-[17px] font-semibold">Reports from the public</h2>
          <ul className="mt-3 divide-y divide-eri-grey-5 text-[14px]">
            {reports.map((r) => (
              <li key={r.id} className="py-2">
                <p className="text-eri-grey-10">{lagosTime(r.at)} · <span className="font-mono">{r.code}</span> · {name(r.agent_id)}{r.phone ? ` · call back ${r.phone}` : ""}</p>
                <p className="mt-1">{r.message ?? "(no message)"}</p>
              </li>
            ))}
            {!reports.length && <li className="py-2 text-eri-grey-10">No reports.</li>}
          </ul>
        </Card>
      </div>

      <Card className="mt-6 p-5">
        <h2 className="text-[17px] font-semibold">Every check, newest first</h2>
        <ul className="mt-3 divide-y divide-eri-grey-5 text-[14px]">
          {log.slice(0, 200).map((c) => (
            <li key={c.id} className="flex flex-wrap justify-between gap-2 py-2">
              <span>{lagosTime(c.at)} · <span className="font-mono">{c.code}</span> · {name(c.agent_id)} · {c.via === "qr" ? "QR" : "typed"}{c.lat != null ? ` · near ${c.lat}, ${c.lng}` : ""}</span>
              <span className={OK.has(c.result) ? "font-semibold" : "font-semibold text-eri-reject"}>{RESULT_LABEL[c.result]}</span>
            </li>
          ))}
          {!log.length && <li className="py-2 text-eri-grey-10">No checks in the last 30 days.</li>}
        </ul>
      </Card>
    </StudioShell>
  );
}
