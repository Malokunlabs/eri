// Demo data for the research agent prototype. Every figure here is sample
// data for one illustrative study and must not be presented as a real result.

export type Grade = "verified" | "verbal" | "held" | "rejected";

export const gradeLabel: Record<Grade, string> = {
  verified: "Verified",
  verbal: "Verbal",
  held: "Held for back check",
  rejected: "Rejected",
};

export const PHOTO_MARKET = "/images/report-page/ask-eri-image.jpg";
export const PHOTO_STREET = "/images/report-page/monochrome-image-large.jpg";

export const study = {
  title: "Creamer prices, North West",
  question:
    "Are retailers in the North West selling our 35g creamer above the recommended ₦140?",
  approver: "Kemi A., Head of Trade Marketing",
  stops: 180,
  days: 10,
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
  { name: "Collection template", stage: "shape", status: "Draft" },
  { name: "Sample and quotas", stage: "shape", status: "Draft" },
  { name: "Consent and ethics note", stage: "approve", status: "Ready" },
  { name: "Approval and invoice", stage: "approve", status: "Waiting" },
  { name: "Fieldwork plan", stage: "field", status: "Live" },
  { name: "Daily field report", stage: "field", status: "Day 6" },
  { name: "Evidence feed", stage: "field", status: "129" },
  { name: "QA log", stage: "field", status: "6 open" },
  { name: "Topline", stage: "report", status: "Draft" },
  { name: "Final report and deck", stage: "report", status: "Draft" },
];

export const stateProgress = [
  { state: "Kano", done: 58, planned: 70, health: "On track" },
  { state: "Kaduna", done: 41, planned: 55, health: "On track" },
  { state: "Katsina", done: 30, planned: 55, health: "Catching up" },
] as const;

export type Evidence = {
  value: string;
  stage: string;
  place: string;
  researcher: string;
  time: string;
  grade: Grade;
  crop: string;
};

export const evidenceFeed: Evidence[] = [
  { value: "₦150", stage: "Retail", place: "Fagge, Kano", researcher: "ERI-4821", time: "10:42", grade: "verified", crop: "30% 60%" },
  { value: "₦128", stage: "Wholesale", place: "Dala, Kano", researcher: "ERI-3302", time: "10:20", grade: "verbal", crop: "70% 40%" },
  { value: "₦190", stage: "Retail", place: "Zaria, Kaduna", researcher: "ERI-2915", time: "Yesterday", grade: "held", crop: "50% 80%" },
  { value: "₦118", stage: "Distributor", place: "Katsina", researcher: "ERI-2210", time: "09:55", grade: "verified", crop: "85% 55%" },
];

export const chain = [
  { stage: "Distributor", price: 118 },
  { stage: "Wholesale", price: 128 },
  { stage: "Retail", price: 150 },
];

export const RRP = 140;
