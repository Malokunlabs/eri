import type { ReportInterview } from "@/features/studio/report-data";
import { templateByKey } from "@/features/studio/templates";
import type { Place, Question } from "@/features/studio/types";

// Illustrative sample for the public Studio page: a pharmacy mystery shop.
// Not client data; labelled as a sample wherever it appears.

const mystery = templateByKey("mystery-shopping")!;

export const sampleQuestions: Question[] = mystery.questions.filter((q) =>
  ["available", "recommended", "price_quoted", "advice"].includes(q.id),
);

export const samplePlaces: Pick<Place, "id" | "market" | "area" | "state" | "quota">[] = [
  { id: "p1", market: "Bodija pharmacies", area: "Bodija", state: "Oyo", quota: 20 },
  { id: "p2", market: "Kuto and Panseke", area: "Abeokuta South", state: "Ogun", quota: 20 },
];

const avail = ["Yes, on display", "Yes, on display", "Yes, brought from the back", "Yes, on display", "No, out of stock"];
const rec = ["The study brand", "A competitor", "No recommendation", "A competitor", "The study brand", "A competitor"];
const price = [3500, 3800, 4200, 3500, 3600, 3900, 3500];

export const sampleInterviews: ReportInterview[] = Array.from({ length: 36 }, (_, k) => ({
  id: `s${k}`,
  place_id: k % 2 ? "p2" : "p1",
  status: k % 11 === 0 ? "held" : "accepted",
  answers: {
    available: avail[k % 5],
    recommended: rec[k % 6],
    price_quoted: price[k % 7] + (k % 2 ? 300 : 0),
    advice: [4, 3, 5, 2, 4, 3][k % 6],
  },
  evidence: k % 4 === 3 ? [] : [{ question_id: "storefront", kind: "photo" }],
}));

export const samplePreviewQuestion: Question = {
  id: "preview_recommended",
  type: "single",
  label: "Which brand did staff recommend?",
  options: ["The study brand", "A competitor", "No recommendation"],
};

export const checks = [
  { name: "Too fast", body: "Interviews quicker than a real one could be." },
  { name: "Wrong place", body: "Done outside the market or area it was assigned to." },
  { name: "Reused photo", body: "The same picture sent for two different interviews." },
  { name: "Unbelievable numbers", body: "Prices and counts outside the range you set." },
  { name: "Same answer every time", body: "Every rating identical, a sign nobody was asked." },
  { name: "Same respondent twice", body: "One person counted as two." },
];

export const studioFaqs = [
  {
    question: "What is Eri Studio?",
    answer:
      "Eri Studio is software for running your own field research in Nigeria. You pick a template, invite your own field team, collect interviews on phones that work offline, check every answer and share a report where each figure is graded by the evidence behind it.",
  },
  {
    question: "Do my field agents need to install an app?",
    answer:
      "No. Each agent opens a private link on their own phone. The field app works in the browser, keeps working without signal, and sends interviews when the connection returns.",
  },
  {
    question: "How do I know my agents really did the interviews?",
    answer:
      "Every interview records consent, time and location, and can require photos or audio. Automatic checks flag interviews that were too fast, done in the wrong place, reused a photo or gave unbelievable numbers, and you can order a back-check call before accepting them.",
  },
  {
    question: "What if I do not have a field team?",
    answer:
      "Add Eri field agents to any place in your study. They are vetted, work in the same field app and pass the same checks as your own team. You see a fixed price before anything is booked.",
  },
  {
    question: "Who owns the data?",
    answer:
      "You do. Your workspace is isolated in the database, you can export or delete your data at any time, and Eri does not reuse it unless you opt in.",
  },
  {
    question: "How much does it cost?",
    answer:
      "Free for one live study with up to 50 responses and three agents. Solo is ₦25,000 a month and Team is ₦120,000 a month. Eri field agents and researcher help are optional add-ons.",
  },
];
