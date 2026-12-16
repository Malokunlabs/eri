import { redirect } from "next/navigation";

import { requireMember } from "@/features/studio/server";

export type CardRow = { code: string; version: number; issued_at: string; lost_at: string | null };
export type CardStatus = "active" | "suspended" | "revoked";
export type EriAgent = {
  id: string;
  workspace_id: string;
  name: string;
  phone: string | null;
  home_market: string;
  photo: string | null;
  card_status: CardStatus | null;
  status: "invited" | "active" | "removed";
  invite_token: string;
  created_at: string;
  cards: CardRow[];
};
export type CheckRow = {
  id: string;
  at: string;
  code: string;
  result: "active" | "suspended" | "revoked" | "card_lost" | "not_found" | "researcher" | "limited";
  via: "qr" | "typed";
  agent_id: string | null;
  lat: number | null;
  lng: number | null;
};
export type AlertRow = {
  id: string;
  at: string;
  kind: "invalid_card" | "report" | "far_apart" | "busy_card" | "wrong_codes";
  code: string;
  agent_id: string | null;
  detail: string;
};
export const ALERT_LABEL: Record<AlertRow["kind"], string> = {
  invalid_card: "Invalid card checked",
  report: "Report",
  far_apart: "Checked far apart",
  busy_card: "Checked too often",
  wrong_codes: "Code guessing",
};
export type ReportRow = { id: string; at: string; code: string; agent_id: string | null; message: string | null; phone: string | null };

export const AGENT_FIELDS = "id, workspace_id, name, phone, home_market, photo, card_status, status, invite_token, created_at, cards(code, version, issued_at, lost_at)";

// Signed-in Eri admins only; everyone else goes back to Studio.
export async function requireEriAdmin() {
  const ctx = await requireMember();
  const { data } = await ctx.supabase.rpc("is_eri_admin");
  if (data !== true) redirect("/studio/home");
  return ctx;
}

export const currentCard = (a: Pick<EriAgent, "cards">) => a.cards.find((c) => !c.lost_at) ?? null;

export const lagosTime = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

export const RESULT_LABEL: Record<CheckRow["result"], string> = {
  active: "Valid",
  researcher: "Studio researcher",
  suspended: "Suspended card",
  revoked: "Revoked card",
  card_lost: "Lost card",
  not_found: "Unknown code",
  limited: "Rate limited",
};

// Dashboard windows, computed per request on the server.
export const daysAgo = (n: number) => new Date(Date.now() - n * 864e5).toISOString();
