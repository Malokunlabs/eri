import { templates } from "@/features/studio/templates";
import type { Template } from "@/features/studio/types";

// Picks the closest template for a plain-language brief, so a new study
// starts from tested questions instead of a blank page. Rules, not a model:
// the owner always sees why a template was chosen and can pick another.
const signals: Record<string, string[]> = {
  "price-trace": ["price", "prices", "margin", "markup", "shelf", "distributor", "wholesale", "wholesaler", "retail", "stock", "stockout", "pack", "sku", "availability", "supply chain", "trade", "facings", "share of shelf", "display", "audit", "retail audit"],
  "shelf-test": ["shelf test", "test and control", "control shops", "control group", "pilot", "sell faster", "faster", "sell more", "sales", "rate of sale", "sell-through", "uplift", "promotion", "promo", "new pack", "pack size", "planogram", "in-store"],
  "merchant-pulse": ["pos", "merchant", "merchants", "trader", "traders", "payment", "payments", "transfer", "fintech", "loan", "credit", "agent banking", "cash", "wallet", "ussd", "savings", "switch"],
  "mystery-shopping": ["mystery", "attendant", "attendants", "staff", "service", "branch", "branches", "outlet", "pharmacy", "pharmacies", "recommend", "customer experience", "compliance", "greeting"],
  "product-testing": ["taste", "sample", "sampling", "new product", "recipe", "try", "liking", "prefer", "packaging", "flavour", "flavor", "concept", "purchase intent"],
  "ux-testing": ["app", "website", "site", "sign up", "signup", "onboarding", "usability", "ux", "ui", "screen", "checkout", "users", "first-time"],
};

export function matchBrief(brief: string): { template: Template; hits: string[] } | null {
  const text = ` ${brief.toLowerCase().replace(/[^a-z0-9\s-]/g, " ")} `;
  let best: { template: Template; hits: string[] } | null = null;
  for (const t of templates) {
    const hits = (signals[t.key] ?? []).filter((w) => text.includes(` ${w} `) || text.includes(` ${w}s `));
    if (hits.length && (!best || hits.length > best.hits.length)) best = { template: t, hits };
  }
  return best;
}

export function titleFromBrief(brief: string) {
  const words = brief.replace(/[?.!]+$/, "").split(/\s+/).filter(Boolean);
  const t = words.slice(0, 7).join(" ");
  return (t.charAt(0).toUpperCase() + t.slice(1)).slice(0, 80) || "Untitled study";
}
