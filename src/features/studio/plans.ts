// Studio software plans. Field agents, review and design help are add-ons,
// priced separately from Eri's rate card.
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

export const addOns = [
  { name: "Eri field agents", price: "Per completed, checked interview, by city", note: "Vetted researchers from Eri's network, in all six zones." },
  { name: "Eri review", price: "₦150,000 / $150 per study", note: "An Eri analyst checks flagged interviews and signs off your report." },
  { name: "Study design call", price: "₦50,000 / $50 per hour", note: "Shape the questions and sample with an Eri researcher." },
  { name: "Extra responses", price: "₦50 / $0.05 each", note: "Each accepted response over your plan." },
];
