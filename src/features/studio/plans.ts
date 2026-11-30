// Studio pricing.
// Software plans are monthly. Everything that puts Eri people to work is an
// add-on, priced from Eri's 2026 rate card and GU2K's published brand prices,
// so self-serve never undercuts a managed study.

export const plans = [
  {
    key: "free",
    name: "Free",
    price: { ngn: "₦0", usd: "$0" },
    blurb: "Try a real study end to end.",
    lines: ["1 live study at a time", "50 responses per study", "3 field agents", "All templates", "\"Made with Eri\" on reports"],
  },
  {
    key: "solo",
    name: "Solo",
    price: { ngn: "₦25,000", usd: "$19" },
    blurb: "For independent researchers and consultants.",
    lines: ["Unlimited studies", "1,000 responses a month", "15 field agents", "CSV and PDF exports", "No watermark"],
  },
  {
    key: "team",
    name: "Team",
    price: { ngn: "₦120,000", usd: "$99" },
    blurb: "For insight, trade and research teams.",
    lines: ["Everything in Solo", "5 editors and reviewers", "5,000 responses a month", "Unlimited field agents", "API access and priority support"],
  },
] as const;

export type AddOn = { name: string; price: string; note: string };

// People on the ground, booked through Eri. Starting prices; the fixed quote
// depends on places and sample, and is shown before anything is booked.
export const fieldAddOns: AddOn[] = [
  { name: "Survey interviews", price: "₦2,800 per completed interview", note: "Recruited, interviewed and checked by Eri agents, incentives included. ₦2,400 each from 1,000 interviews." },
  { name: "Data collection agent", price: "From ₦55,000 per agent", note: "A trained GU2K agent working your study in your field app." },
  { name: "Mystery shopping", price: "From ₦50,000 per visit", note: "Scripted visit, receipt and storefront photo, scored on your form." },
  { name: "In-depth interviews", price: "From ₦30,000 per interview", note: "Recruited to your screener, recorded with consent." },
  { name: "Vox pops", price: "From ₦35,000 per set", note: "Short filmed street interviews in English, Pidgin or a local language." },
  { name: "Focus groups", price: "From ₦150,000 per group", note: "Recruit six to seat eight, moderated, recorded." },
  { name: "Transcription", price: "From ₦15,000 per recording", note: "Verbatim transcripts with timestamps." },
  { name: "Project manager", price: "From ₦50,000", note: "An Eri project manager runs your field team for you." },
];

// Research help from Eri's team, from the 2026 rate card.
export const researchAddOns: AddOn[] = [
  { name: "Questionnaire review", price: "₦150,000 to ₦300,000", note: "An Eri researcher checks wording, order, logic and sample before you launch." },
  { name: "Topline summary", price: "₦300,000 to ₦500,000", note: "The headline numbers and what they mean, written up after fieldwork." },
  { name: "Full insight report", price: "₦750,000 to ₦1.5M", note: "Analysis, charts and recommendations, every number linked to its evidence." },
  { name: "Stakeholder presentation", price: "₦250,000 to ₦500,000", note: "Findings presented to your team by an Eri researcher." },
];

export const overage = { name: "Extra responses", price: "₦50 / $0.05 each", note: "Each accepted response over your plan's monthly allowance." };
