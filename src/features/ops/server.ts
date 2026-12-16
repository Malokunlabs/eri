import type { SupabaseClient } from "@supabase/supabase-js";

import type { Gate, Gig } from "@/features/ops/model";
import { PRE_GATES } from "@/features/ops/model";

export type AgentState = { id: string; name: string; home_market: string; card: string | null; cardActive: boolean; appConnected: boolean; checked: boolean };
export const agentReady = (a: AgentState) => a.cardActive && a.appConnected && a.checked;

// Mirrors ops_agent_ready() in the database, so the screen shows why an agent is not ready.
export async function agentStates(sb: SupabaseClient, ids: string[]): Promise<Map<string, AgentState>> {
  if (!ids.length) return new Map();
  const [{ data: agents }, { data: checks }] = await Promise.all([
    sb.from("agents").select("id, name, home_market, card_status, status, cards(code, lost_at)").in("id", ids),
    sb.from("check_log").select("agent_id").in("agent_id", ids).eq("result", "active").limit(5000),
  ]);
  const checked = new Set((checks ?? []).map((c) => c.agent_id as string));
  return new Map(
    (agents ?? []).map((a) => {
      const card = (a.cards as { code: string; lost_at: string | null }[]).find((c) => !c.lost_at)?.code ?? null;
      return [a.id as string, {
        id: a.id as string,
        name: a.name as string,
        home_market: a.home_market as string,
        card,
        cardActive: a.card_status === "active" && Boolean(card),
        appConnected: a.status === "active",
        checked: checked.has(a.id as string),
      }];
    }),
  );
}

export const preGatesDone = (gates: Pick<Gate, "gate">[]) => PRE_GATES.filter((g) => gates.some((x) => x.gate === g.key)).length;

export function column(g: Gig, gates: Pick<Gate, "gate">[], agents: AgentState[]): "setup" | "ready" | "live" | "closed" {
  if (g.stage !== "setup") return g.stage;
  return preGatesDone(gates) === PRE_GATES.length && agents.length > 0 && agents.every(agentReady) ? "ready" : "setup";
}
