import { siteConfig } from "@/lib/site-config";

import { groundApi } from "@/features/groundapi/spec";
import { studyFaqs } from "@/features/research-agent/faq";

// A plain-text guide for AI assistants and answer engines (llmstxt.org).
export const dynamic = "force-static";

export function GET() {
  const base = siteConfig.url;
  const body = `# Eri

> Eri is a field intelligence company in Nigeria. It gathers verified evidence in person from markets, shops, streets and homes, and shows the proof behind every number. Eri is a Malokun Labs company, based in Lagos.

## Products

- [Run a study](${base}/studies): describe what you need to know and where in Nigeria. Eri plans the study, books vetted local researchers, pays them, checks every answer and returns a report with the evidence behind each figure. You approve once and pay once.
- [Ask Eri](${siteConfig.askEriHref}): ask questions of field evidence Eri already holds on how Lagos merchants buy, sell and run their businesses.
- [GroundAPI](${base}/groundapi): for software and AI agents. ${groundApi.pitch}
- [Services](${base}/services): field research and data collection, mystery shopping, retail audits, trade spend verification and full-service research.

## GroundAPI for agents

- MCP server (streamable HTTP): ${groundApi.mcp}. Tools: ground_coverage, ground_quote, ground_book, ground_order, ground_orders, ground_results, ground_cancel. Listing tools and ground_coverage need no key.
- OpenAPI: ${base}/groundapi/openapi.json
- Flow: ${groundApi.steps.map((s) => `${s.tool} (${s.text})`).join(" Then ")}
- Kinds: ${groundApi.kinds.map((k) => `${k.kind}: ${k.what}, from ${k.minimum} results`).join("; ")}.
- Billing: per verified result in naira, priced by each quote. Results that fail checks are not billed.
- Keys: ${groundApi.keyEmail}

## Proof

- [Case studies](${base}/case-studies): published field projects, including a nationwide informal economy survey across 35 states.
- [Insights](${base}/insights): field notes and correspondence from Eri's researchers.

## Questions about running a study

${studyFaqs.map((f) => `### ${f.question}\n\n${f.answer}`).join("\n\n")}

## Contact

- Email: ${siteConfig.contact.email}
- WhatsApp: ${siteConfig.contact.whatsappHref}
- Address: ${siteConfig.contact.address}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
