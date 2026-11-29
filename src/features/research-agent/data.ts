// Data for the research agent example study.
//
// The findings are real: they come from Eri's 2026 non-dairy creamer
// price trace in Kaduna and Kano (14 interviews across six markets). The
// study was client work, so the client's brand, its rivals and every
// business interviewed are anonymised. The people in the conversation
// (the approver, the buyer) are illustrative.

export type Grade = "verified" | "verbal" | "held" | "rejected";

export const gradeLabel: Record<Grade, string> = {
  verified: "Verified",
  verbal: "Verbal",
  held: "Held for back check",
  rejected: "Rejected",
};

// Field photograph from the Monochrome Lagos archive (Logo Oluwamuyiwa).
export const PHOTO_FIELD = "/images/research-agent/monochrome-lagos-fabric-market.jpg";
export const PHOTO_FIELD_CREDIT = "Monochrome Lagos";
export const PHOTO_STREET = "/images/report-page/monochrome-image-large.jpg";

export const EXAMPLE_NOTE =
  "Example study. The findings are real, from Eri's 2026 creamer price trace in Kaduna and Kano, with brands and businesses anonymised. The people in the conversation are illustrative.";

export const study = {
  title: "Creamer prices, North West",
  question:
    "How is our 12g creamer priced from distributor to shop in Kaduna and Kano, and how do our two main rivals compare?",
  approver: "Kemi A., Head of Trade Marketing",
  interviews: 14,
  markets: 6,
};

export type StageId = "shape" | "approve" | "field" | "report";

export const stages: { id: StageId; label: string }[] = [
  { id: "shape", label: "Shape" },
  { id: "approve", label: "Approve" },
  { id: "field", label: "Field" },
  { id: "report", label: "Report" },
];

export type StudyDoc = {
  name: string;
  stage: StageId;
  status: string;
};

export const studyFile: StudyDoc[] = [
  { name: "Study brief", stage: "shape", status: "Draft" },
  { name: "Proposal and quote", stage: "shape", status: "Draft" },
  { name: "Interview guide", stage: "shape", status: "Draft" },
  { name: "Markets and chain links", stage: "shape", status: "Draft" },
  { name: "Consent and ethics note", stage: "approve", status: "Ready" },
  { name: "Approval and invoice", stage: "approve", status: "Waiting" },
  { name: "Fieldwork plan", stage: "field", status: "Live" },
  { name: "Field report", stage: "field", status: "Round 1" },
  { name: "Evidence feed", stage: "field", status: "11" },
  { name: "QA log", stage: "field", status: "2 open" },
  { name: "Topline", stage: "report", status: "Draft" },
  { name: "Final report and deck", stage: "report", status: "Draft" },
];

// Interviews per state at the end of round 1. Kaduna finished, distributor
// included; heavy rain slowed the first Kano round and Singa Market, Kano's
// supply hub, was still to come.
export const stateProgress = [
  { state: "Kaduna", done: 7, planned: 7, health: "Complete" },
  { state: "Kano", done: 4, planned: 7, health: "Catching up" },
] as const;

export type Evidence = {
  value: string;
  stage: string;
  place: string;
  note: string;
  grade: Grade;
};

export const evidenceFeed: Evidence[] = [
  { value: "₦100 a unit", stage: "Retail", place: "Tarauni, Kano", note: "Bought at ₦800 a roll of ten", grade: "verified" },
  { value: "₦15,900 a carton", stage: "Distributor", place: "Central Market, Kaduna", note: "Matches what two wholesalers pay", grade: "verified" },
  { value: "₦16,000 a carton", stage: "Wholesale", place: "Kasuwa Bacci, Kaduna", note: "Recorded interview", grade: "verbal" },
  { value: "₦19,200 a carton", stage: "Wholesale", place: "Laraban Mata, Kano", note: "Pack size conflicts with its distributor", grade: "held" },
];

// Markup added at each link for the client's 12g pack, from the recorded
// buy and sell prices. Wholesale: ₦15,900 bought, up to ₦16,300 sold a
// carton in Kaduna; ₦16,300 bought, ₦17,500 sold in Tarauni, Kano. Shops: a roll of ten bought at ₦850 to ₦900 (Kaduna) or ₦800
// (Tarauni, Kano), each unit sold at ₦100.
export const markup = [
  { link: "Wholesale, Kaduna", label: "under 3%", value: 2.5 },
  { link: "Wholesale, Kano", label: "about 7%", value: 7.4 },
  { link: "Shop, Kaduna", label: "11 to 18%", value: 17.6 },
  { link: "Shop, Kano", label: "25%", value: 25 },
];

export const SHELF_PRICE = 100;
