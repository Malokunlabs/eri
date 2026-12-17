import type { Metadata } from "next";

import { SiteHeader } from "@/components/layout/site-header";
import { groundApi } from "@/features/groundapi/spec";
import { siteConfig } from "@/lib/site-config";

const title = "GroundAPI: verified ground truth from Nigeria for AI agents";
const description =
  "Let your software or AI agent order shelf, price and presence checks across Nigeria. Real people, photos with time and place, checked before delivery. Pay only for results that pass.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/groundapi" },
  openGraph: { title, description, url: "/groundapi" },
  twitter: { card: "summary_large_image", title, description },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebAPI",
  "@id": `${siteConfig.url}/groundapi#api`,
  name: "Eri GroundAPI",
  description,
  url: `${siteConfig.url}/groundapi`,
  documentation: `${siteConfig.url}/groundapi/openapi.json`,
  areaServed: { "@type": "Country", name: "Nigeria" },
  provider: { "@id": `${siteConfig.url}/#organization` },
};

const mcpConfig = `{
  "mcpServers": {
    "eri-groundapi": {
      "type": "http",
      "url": "${groundApi.mcp}",
      "headers": { "Authorization": "Bearer YOUR_GROUNDAPI_KEY" }
    }
  }
}`;

const curl = `curl -X POST ${groundApi.base}/quotes \\
  -H "Authorization: Bearer $GROUNDAPI_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"kind":"check","title":"Cocoa drinks shelf check",
       "brief":"Photo of the cocoa drinks shelf and the price of the smallest sachet.",
       "places":[{"state":"Lagos","area":"Yaba","quantity":100}],
       "due_on":"2027-01-20"}'`;

const code = "overflow-x-auto rounded-[14px] bg-eri-ink p-4 text-[13px] leading-relaxed text-eri-paper";
const label = "text-[12px] font-semibold tracking-[0.08em] text-eri-proof uppercase";
const h2 = "font-display text-[30px] leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-[38px]";

export default function GroundApiPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader variant="light" />
      <main id="main-content" className="bg-eri-paper text-eri-ink">
        <section className="mx-auto w-full max-w-[1096px] px-4 pt-14 pb-16 sm:px-6 sm:pt-20 lg:px-8">
          <p className={label}>GroundAPI</p>
          <h1 className="mt-4 max-w-[18ch] font-display text-[42px] leading-[1.04] font-semibold tracking-[-0.03em] text-balance sm:text-[64px]">
            Your agent can see the internet. Now it can see the market.
          </h1>
          <p className="mt-6 max-w-[60ch] text-[17px] leading-relaxed text-eri-grey-11">{groundApi.pitch}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`mailto:${groundApi.keyEmail}?subject=GroundAPI%20key`} className="eri-press inline-flex min-h-12 items-center rounded-[14px] bg-eri-ink px-5 text-[15px] font-semibold text-eri-paper hover:bg-eri-ink-soft">
              Ask for a key
            </a>
            <a href="/groundapi/openapi.json" className="eri-press inline-flex min-h-12 items-center rounded-[14px] border border-eri-grey-6 px-5 text-[15px] font-semibold hover:border-eri-ink">
              OpenAPI file
            </a>
          </div>
          <p className="mt-3 text-[14px] text-eri-grey-11">
            Keys come from <span className="select-all font-medium text-eri-ink">{groundApi.keyEmail}</span>, usually the same working day.
          </p>
        </section>

        <section className="border-t border-eri-grey-5 bg-eri-white">
          <div className="mx-auto grid w-full max-w-[1096px] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div className="min-w-0">
              <p className={label}>Connect an agent</p>
              <h2 className={`mt-3 ${h2}`}>One MCP server, seven tools</h2>
              <p className="mt-4 text-[16px] leading-relaxed text-eri-grey-11">
                Add GroundAPI to Claude, Cursor or any client that speaks the Model Context Protocol. Listing tools and checking coverage need no key.
              </p>
              <p className="mt-4 text-[14px] text-eri-grey-11">Server URL</p>
              <pre className={`mt-2 ${code}`}><code className="select-all">{groundApi.mcp}</code></pre>
            </div>
            <div className="min-w-0">
              <p className="text-[14px] text-eri-grey-11">Client config</p>
              <pre className={`mt-2 ${code}`}><code>{mcpConfig}</code></pre>
            </div>
          </div>
        </section>

        <section className="border-t border-eri-grey-5">
          <div className="mx-auto w-full max-w-[1096px] px-4 py-16 sm:px-6 lg:px-8">
            <p className={label}>How an order runs</p>
            <h2 className={`mt-3 ${h2}`}>Four calls from question to proof</h2>
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {groundApi.steps.map((s, i) => (
                <li key={s.tool} className="flex flex-col gap-3 rounded-[18px] border border-eri-grey-5 bg-eri-white p-5">
                  <span className="font-display text-[28px] leading-none font-semibold text-eri-proof">{i + 1}</span>
                  <code className="text-[14px] font-semibold">{s.tool}</code>
                  <p className="text-[15px] leading-relaxed text-eri-grey-11">{s.text}</p>
                  <code className="mt-auto text-[12px] text-eri-grey-10">{s.http}</code>
                </li>
              ))}
            </ol>
            <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
              <div className="min-w-0">
                <h3 className="font-display text-[24px] font-semibold">What you can order</h3>
                <ul className="mt-4 flex flex-col gap-4">
                  {groundApi.kinds.map((k) => (
                    <li key={k.kind} className="border-l-2 border-eri-proof pl-4">
                      <code className="text-[14px] font-semibold">{k.kind}</code>
                      <p className="mt-1 text-[15px] text-eri-grey-11">{k.what}. From {k.minimum} results.</p>
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-[15px] leading-relaxed text-eri-grey-11">
                  Prices come back with every quote, per verified result in naira. Anything that fails checks is redone at Eri&apos;s cost or not billed.
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-[14px] text-eri-grey-11">Or call it over HTTP</p>
                <pre className={`mt-2 ${code}`}><code>{curl}</code></pre>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-eri-grey-5 bg-eri-bone/50">
          <div className="mx-auto w-full max-w-[1096px] px-4 py-16 sm:px-6 lg:px-8">
            <h2 className={h2}>Built for agents that must not guess</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-3">
              {[
                ["Real people, real places", "Vetted local people visit shops, markets and streets across Nigeria. Every photo carries the time and coordinates it was taken."],
                ["Checked before you see it", "Each result is reviewed before it reaches your agent. Only verified results are returned and billed."],
                ["Your user stays in charge", "Quotes are free. Booking is a separate call, so an agent can show the price and ask before committing anyone."],
              ].map(([t, d]) => (
                <div key={t} className="min-w-0">
                  <h3 className="text-[17px] font-semibold">{t}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-eri-grey-11">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
