// The Ops Outpost's fixed vocabulary: the gates every gig passes and the
// value-loop entries it can record. The database enforces the same lists.

export type Stage = "setup" | "live" | "closed" | "cancelled";
export type GateKey = "brief" | "instrument" | "authority" | "payment" | "safety" | "delivered" | "invoiced" | "paid";
export type ValueKind = "earners" | "proofs" | "ask_eri" | "content" | "referral" | "next_brief";

export type Gig = {
  id: string;
  ref: string;
  title: string;
  client: string;
  programme_ref: string;
  round_ref: string;
  gig_type: string;
  place: string;
  start_date: string | null;
  end_date: string | null;
  spots: number | null;
  budget_line: string;
  owner: string;
  study_id: string | null;
  stage: Stage;
  issues: string;
  cancel_reason: string;
  created_at: string;
};
export type Gate = { gig_id: string; gate: GateKey; note: string; done_by_email: string | null; done_at: string };
export type Value = { id: string; gig_id: string; kind: ValueKind; qty: number; note: string; added_at: string };

export const PRE_GATES: { key: GateKey; label: string; help: string }[] = [
  { key: "brief", label: "Brief approved", help: "Client brief, scope and sample signed off." },
  { key: "instrument", label: "Consent script and questionnaire ready", help: "Final version loaded in Studio or the form tool." },
  { key: "authority", label: "Client authority letter on file", help: "Paste the Drive link. Write \"Eri's own work\" if no client name is used." },
  { key: "payment", label: "Payment plan confirmed", help: "Agent pay, transport and payout method agreed and funded." },
  { key: "safety", label: "Safety briefing done", help: "Agents briefed: never ask for money, PIN, BVN or password; report a lost card at once." },
];
export const CLOSE_GATES: { key: GateKey; label: string; help: string }[] = [
  { key: "delivered", label: "Delivered to client", help: "Data, report or files sent and acknowledged." },
  { key: "invoiced", label: "Invoiced", help: "Invoice number or link." },
  { key: "paid", label: "Agents paid", help: "Every agent on this gig paid in full." },
];
export const VALUE_LABEL: Record<ValueKind, string> = {
  earners: "New GU2K earners recruited",
  proofs: "Proofs added to Arena",
  ask_eri: "Data added to Ask Eri",
  content: "Content or case study",
  referral: "Referral",
  next_brief: "Next brief from this client",
};
export const STAGE_LABEL: Record<Stage | "ready", string> = { setup: "Setup", ready: "Ready to go", live: "Live", closed: "Closed", cancelled: "Cancelled" };
