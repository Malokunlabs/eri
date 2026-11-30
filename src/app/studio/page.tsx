import type { Metadata } from "next";
import Link from "next/link";

import { SiteHeader } from "@/components/layout/site-header";
import { checks, sampleInterviews, samplePlaces, samplePreviewQuestion, sampleQuestions, studioFaqs } from "@/features/studio/landing-data";
import { PhonePreview } from "@/features/studio/phone-preview";
import { fieldAddOns, plans } from "@/features/studio/plans";
import { ReportView } from "@/features/studio/report-view";
import { templates } from "@/features/studio/templates";
import { siteConfig } from "@/lib/site-config";

const title = "Eri Studio: run your own field research in Nigeria";
const description =
  "Templates, your own field team, an offline field app and automatic quality checks. Every number in your report is graded by the evidence behind it. Free to start.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/studio" },
  openGraph: { title, description, url: "/studio" },
  twitter: { card: "summary_large_image", title, description },
};

const steps = [
  { n: "01", title: "Pick a template", body: "Questions, consent script, field guide and report layout, built from studies Eri has run in Nigerian markets." },
  { n: "02", title: "Shape it", body: "Edit questions with a live phone preview. Set places, quotas and the evidence each answer needs." },
  { n: "03", title: "Invite your field team", body: "Send each agent a private link on WhatsApp. No app store, no password. Short of people? Add Eri agents." },
  { n: "04", title: "Collect, even offline", body: "Consent, location, time, photos and audio are saved on the phone and sent when the signal returns." },
  { n: "05", title: "Check every answer", body: "Automatic flags, a review queue and back-check calls. Nothing reaches your numbers unchecked." },
  { n: "06", title: "Share the proof", body: "A report where every figure says how many answers are Verified, Verbal or Held. Export or share a private link." },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": `${siteConfig.url}/studio#app`,
      name: "Eri Studio",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web, Android, iOS",
      description,
      url: `${siteConfig.url}/studio`,
      offers: plans.map((p) => ({ "@type": "Offer", name: p.name, price: p.price.ngn.replace(/[^\d]/g, "") || "0", priceCurrency: "NGN" })),
      provider: { "@id": `${siteConfig.url}/#organization` },
    },
    {
      "@type": "FAQPage",
      "@id": `${siteConfig.url}/studio#faq`,
      mainEntity: studioFaqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
    },
  ],
};

const cta = "eri-press inline-flex min-h-12 items-center justify-center rounded-[14px] bg-eri-ink px-6 text-[15px] font-semibold text-eri-paper hover:bg-eri-ink-soft";
const ghost = "eri-press inline-flex min-h-12 items-center justify-center rounded-[14px] border border-eri-grey-7 px-6 text-[15px] font-semibold text-eri-ink hover:border-eri-ink";

export default function StudioLanding() {
  return (
    <div className="eri-app bg-eri-paper text-eri-ink">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader variant="light" />

      <main id="main-content">
        {/* Hero */}
        <section className="mx-auto grid w-full max-w-[1180px] items-center gap-12 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:pt-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-eri-grey-6 bg-eri-white px-3 py-1 text-[13px] font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-eri-proof" /> Eri Studio · Free to start
            </p>
            <h1 className="mt-5 font-display text-[44px] leading-[1.02] font-semibold tracking-[-0.03em] sm:text-[64px]">
              Run your own field study. Keep the proof.
            </h1>
            <p className="mt-5 max-w-[54ch] text-[18px] leading-relaxed text-eri-grey-11">
              Templates, your own field team and a field app that works with no signal. Every number in your report shows the evidence behind it.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/studio/login" className={cta}>Start free</Link>
              <Link href="#how" className={ghost}>See how it works</Link>
            </div>
            <p className="mt-4 text-[13px] text-eri-grey-10">
              Already have an account? <Link href="/studio/login" className="font-semibold text-eri-ink underline underline-offset-4">Sign in</Link>. Rather have Eri run it for you? <Link href="/studies" className="font-semibold text-eri-ink underline underline-offset-4">Run a study</Link>.
            </p>
          </div>
          <div className="relative">
            <PhonePreview title="Pharmacy advice check" place="Bodija, Ibadan · sample" questions={[samplePreviewQuestion, sampleQuestions.find((q) => q.id === "advice")!]} />
            <p className="mt-3 text-center text-[12px] text-eri-grey-10">Tap the answers. This is the field app your agents use.</p>
          </div>
        </section>

        <section className="border-y border-eri-grey-5 bg-eri-white">
          <ul className="mx-auto grid w-full max-w-[1180px] gap-6 px-4 py-6 text-[14px] sm:grid-cols-4 sm:px-6">
            {["Works offline on low-end Android", "Your own agents, or Eri's", "Automatic quality checks", "Every figure graded by evidence"].map((t) => (
              <li key={t} className="flex items-center gap-2 font-semibold"><span className="text-eri-proof">✓</span>{t}</li>
            ))}
          </ul>
        </section>

        {/* How it works */}
        <section id="how" className="mx-auto w-full max-w-[1180px] scroll-mt-24 px-4 py-20 sm:px-6">
          <h2 className="max-w-[20ch] font-display text-[36px] leading-[1.08] font-semibold tracking-[-0.02em] sm:text-[48px]">From question to proof, without an agency in the middle.</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {steps.map((s) => (
              <li key={s.n} className="rounded-[20px] border border-eri-grey-5 bg-eri-white p-6">
                <p className="font-display text-[15px] font-semibold text-eri-proof">{s.n}</p>
                <h3 className="mt-2 text-[19px] font-semibold">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-eri-grey-11">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Templates */}
        <section className="bg-eri-white py-20">
          <div className="mx-auto w-full max-w-[1180px] px-4 sm:px-6">
            <h2 className="font-display text-[36px] leading-[1.08] font-semibold tracking-[-0.02em] sm:text-[48px]">Start from a study that has already worked.</h2>
            <p className="mt-3 max-w-[60ch] text-[16px] text-eri-grey-11">Each template brings tested questions, a consent script, a field guide and a report layout. Change anything before you launch.</p>
            <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {templates.map((t) => (
                <li key={t.key} className="flex flex-col rounded-[20px] border border-eri-grey-5 bg-eri-paper p-6">
                  <p className="text-[12px] font-medium text-eri-grey-10">{t.forWho}</p>
                  <h3 className="mt-1 font-display text-[24px] font-semibold">{t.name}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-eri-grey-11">{t.summary}</p>
                  <div className="mt-4 rounded-[12px] bg-eri-white p-3 text-[13px]">
                    <p className="font-semibold">&ldquo;{t.example.ask}&rdquo;</p>
                    <p className="mt-0.5 text-eri-grey-10">{t.example.where}</p>
                  </div>
                  <p className="mt-auto pt-4 text-[13px] text-eri-grey-10">{t.questions.length} questions · about {t.minMinutes + 2} minutes</p>
                </li>
              ))}
              <li className="flex flex-col justify-center rounded-[20px] border border-dashed border-eri-grey-7 p-6">
                <h3 className="font-display text-[24px] font-semibold">Or start blank</h3>
                <p className="mt-2 text-[14px] text-eri-grey-11">Write your own questions. You still get consent, location, quality checks and grades.</p>
                <Link href="/studio/login" className={`${ghost} mt-5`}>Start free</Link>
              </li>
            </ul>
          </div>
        </section>

        {/* Proof */}
        <section className="mx-auto w-full max-w-[1180px] px-4 py-20 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <h2 className="font-display text-[36px] leading-[1.08] font-semibold tracking-[-0.02em] sm:text-[48px]">A report that shows its working.</h2>
              <p className="mt-4 text-[16px] leading-relaxed text-eri-grey-11">
                Every figure says how many answers sit behind it, and how many are backed by a photo or recording. Your boss, your client or your funder can see exactly how sure to be.
              </p>
              <h3 className="mt-10 text-[17px] font-semibold">Checked before it counts</h3>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {checks.map((c) => (
                  <li key={c.name} className="rounded-[14px] border border-eri-grey-5 bg-eri-white p-3 text-[14px]">
                    <span className="font-semibold">{c.name}.</span> <span className="text-eri-grey-11">{c.body}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-3 text-[13px] font-semibold text-eri-grey-10">Sample report, illustrative data</p>
              <ReportView
                questions={sampleQuestions}
                places={samplePlaces}
                interviews={sampleInterviews}
                headline="One pharmacy in three recommends the brand unprompted"
                summary="Availability is strong, but attendants steer advice-seekers to a competitor more often in Abeokuta than in Ibadan."
                workspace="Sample study"
              />
            </div>
          </div>
        </section>

        {/* Field team */}
        <section className="bg-eri-ink py-20 text-eri-paper">
          <div className="mx-auto grid w-full max-w-[1180px] items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
            <div>
              <h2 className="font-display text-[36px] leading-[1.08] font-semibold tracking-[-0.02em] sm:text-[48px]">Your field team, set up in a minute.</h2>
              <p className="mt-4 max-w-[52ch] text-[16px] leading-relaxed text-eri-grey-7">
                Add an agent, send their private link on WhatsApp, and they are working. Each gets a badge respondents can check at useeri.com/check, so people know who is asking. Pay tallies count only accepted interviews.
              </p>
              <p className="mt-4 max-w-[52ch] text-[16px] leading-relaxed text-eri-grey-7">
                No one in a city? Add Eri field agents to any place. They work in the same app and pass the same checks.
              </p>
            </div>
            <div className="mx-auto w-full max-w-[380px] rounded-[24px] bg-eri-paper p-6 text-eri-ink">
              <p className="text-[12px] font-semibold tracking-wide text-eri-grey-10 uppercase">Field researcher</p>
              <p className="mt-1 font-display text-[28px] font-semibold">Funke Adeyemi</p>
              <div className="mt-4 flex items-end justify-between">
                <div><p className="text-[12px] text-eri-grey-10">Badge</p><p className="text-[20px] font-semibold tracking-wider">ERI-71C0A2</p></div>
                <p className="text-right text-[12px] text-eri-grey-10">Check at<br /><span className="font-semibold text-eri-ink">useeri.com/check</span></p>
              </div>
              <p className="mt-5 rounded-[12px] bg-eri-proof-tint px-3 py-2 text-[13px] font-semibold text-eri-proof">Real field researcher, working today</p>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="mx-auto w-full max-w-[1180px] scroll-mt-24 px-4 py-20 sm:px-6">
          <h2 className="font-display text-[36px] leading-[1.08] font-semibold tracking-[-0.02em] sm:text-[48px]">Pay for software, not for an agency.</h2>
          <p className="mt-3 text-[16px] text-eri-grey-11">Monthly, in naira or dollars. Your studies and data stay yours on every plan.</p>
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {plans.map((p) => (
              <li key={p.key} className={`flex flex-col rounded-[20px] border bg-eri-white p-6 ${p.key === "solo" ? "border-eri-ink" : "border-eri-grey-5"}`}>
                <h3 className="font-display text-[26px] font-semibold">{p.name}</h3>
                <p className="mt-1 text-[14px] text-eri-grey-11">{p.blurb}</p>
                <p className="mt-5 font-display text-[36px] leading-none font-semibold">{p.price.ngn}<span className="text-[15px] font-normal text-eri-grey-10"> / month</span></p>
                <p className="mt-1 text-[13px] text-eri-grey-10">or {p.price.usd} a month</p>
                <ul className="mt-5 flex flex-col gap-2 text-[14px]">
                  {p.lines.map((l) => <li key={l} className="flex gap-2"><span className="text-eri-proof">✓</span>{l}</li>)}
                </ul>
                <div className="mt-auto pt-6">
                  <Link href="/studio/login" className={`${p.key === "solo" ? cta : ghost} w-full`}>
                    {p.key === "free" ? "Start free" : `Choose ${p.name}`}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-10 rounded-[20px] border border-eri-grey-5 bg-eri-white p-6">
            <h3 className="text-[17px] font-semibold">Add Eri people when you need them</h3>
            <ul className="mt-3 grid gap-x-8 gap-y-2 text-[14px] sm:grid-cols-2">
              {fieldAddOns.slice(0, 6).map((a) => (
                <li key={a.name} className="flex justify-between gap-3 border-t border-eri-grey-4 pt-2"><span>{a.name}</span><span className="text-right font-semibold">{a.price}</span></li>
              ))}
            </ul>
            <p className="mt-3 text-[12px] text-eri-grey-10">Starting prices. You get a fixed quote for your places and sample before anything is booked.</p>
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-eri-white py-20">
          <div className="mx-auto w-full max-w-[860px] px-4 sm:px-6">
            <h2 className="font-display text-[36px] font-semibold tracking-[-0.02em]">Questions people ask first</h2>
            <div className="mt-8 divide-y divide-eri-grey-5 border-y border-eri-grey-5">
              {studioFaqs.map((f) => (
                <details key={f.question} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-semibold">
                    {f.question}
                    <span className="text-eri-grey-10 transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-[15px] leading-relaxed text-eri-grey-11">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[1180px] px-4 py-20 text-center sm:px-6">
          <h2 className="mx-auto max-w-[18ch] font-display text-[36px] leading-[1.08] font-semibold tracking-[-0.02em] sm:text-[52px]">Your first study is free.</h2>
          <p className="mx-auto mt-4 max-w-[50ch] text-[16px] text-eri-grey-11">One live study, 50 responses and three agents, with every check and grade included.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/studio/login" className={cta}>Start free</Link>
            <Link href="/studies" className={ghost}>Have Eri run it instead</Link>
          </div>
        </section>
      </main>
    </div>
  );
}
