"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import {
  EXAMPLE_NOTE,
  PHOTO_FIELD,
  SHELF_PRICE,
  evidenceFeed,
  markup,
  gradeLabel,
  stages,
  stateProgress,
  study,
  studyFile,
  type Grade,
  type StageId,
} from "@/features/research-agent/data";
import {
  Camera,
  Check,
  Doc,
  Lock,
  Pin,
  Send,
  Share,
  Shield,
} from "@/features/research-agent/icons";
import { StudyRequestForm } from "@/features/research-agent/study-request-form";

/* ------------------------------------------------------------------ */
/* Small shared pieces                                                  */
/* ------------------------------------------------------------------ */

const gradeStyle: Record<Grade, string> = {
  verified: "bg-eri-proof-tint text-eri-proof",
  verbal: "bg-eri-grey-4 text-eri-grey-11",
  held: "bg-eri-amber-tint text-eri-amber",
  rejected: "bg-eri-reject-tint text-eri-reject",
};

function GradeChip({ grade }: { grade: Grade }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-semibold whitespace-nowrap ${gradeStyle[grade]}`}
    >
      {grade === "verified" && <Shield size={13} />}
      {gradeLabel[grade]}
    </span>
  );
}

function EriMark() {
  return (
    <span
      aria-hidden="true"
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-eri-ink font-display text-[15px] font-semibold text-eri-coral"
    >
      e
    </span>
  );
}

function FromEri({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <EriMark />
      <div className="flex min-w-0 flex-col gap-2.5 pt-0.5 text-[15px] leading-relaxed text-eri-ink">
        {children}
      </div>
    </div>
  );
}

function FromYou({ children }: { children: ReactNode }) {
  return (
    <p className="max-w-[86%] self-end rounded-[18px] rounded-br-[6px] bg-eri-grey-3 px-4 py-2.5 text-[15px] leading-relaxed text-eri-ink">
      {children}
    </p>
  );
}

function Chip({
  children,
  onClick,
  primary = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`eri-press inline-flex min-h-9 items-center rounded-full px-3.5 text-[13px] font-medium ${
        primary
          ? "bg-eri-ink text-eri-paper hover:bg-eri-ink-soft"
          : "border border-eri-grey-6 text-eri-ink hover:border-eri-grey-9"
      }`}
    >
      {children}
    </button>
  );
}

function Paper({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <article
      className={`rounded-[6px] bg-eri-white p-8 shadow-[0_1px_2px_rgb(33_31_28/6%),0_10px_30px_rgb(33_31_28/7%)] sm:p-10 ${className}`}
    >
      {children}
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Conversation per stage                                               */
/* ------------------------------------------------------------------ */

function ExampleDivider() {
  return (
    <p className="flex items-center gap-3 text-[12px] font-medium text-eri-grey-10">
      <span className="h-px flex-1 bg-eri-grey-5" />
      How a study runs, using a real one
      <span className="h-px flex-1 bg-eri-grey-5" />
    </p>
  );
}

function Conversation({
  stage,
  question,
  goTo,
}: {
  stage: StageId;
  question?: string;
  goTo: (s: StageId) => void;
}) {
  if (stage === "shape") {
    return (
      <>
        {question && (
          <>
            <FromYou>{question}</FromYou>
            <FromEri>
              <p>I can plan that. Leave your details and the Eri team will send you a study plan and a fixed quote before anything starts.</p>
            </FromEri>
            <StudyRequestForm question={question} />
            <ExampleDivider />
          </>
        )}
        <FromYou>{study.question}</FromYou>
        <FromEri>
          <p>I can find out. Which states matter most, and do you want each link traced on its own, so you can see where the margin is added?</p>
        </FromEri>
        <FromYou>Kaduna and Kano. The whole chain, and include our two main rivals.</FromYou>
        <FromEri>
          <p>The brief, proposal, markets and interview guide are in your study file.</p>
          <p>Three markets per state. In each, a shop and its wholesaler, then the distributor that wholesaler buys from: 14 recorded interviews. No one is asked to speak for the whole chain, and every pack size needs a photo.</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Chip>Translate to Hausa</Chip>
            <Chip>Add a stock question</Chip>
            <Chip primary onClick={() => goTo("approve")}>Send for approval</Chip>
          </div>
        </FromEri>
      </>
    );
  }
  if (stage === "approve") {
    return (
      <>
        <FromYou>Looks right. Kemi, our head of trade marketing, signs off on spend.</FromYou>
        <FromEri>
          <p>Sent. Kemi sees the scope, the spend ceiling, the consent text and the data setting, and can approve without an account.</p>
          <p>Fieldwork starts the day the study is funded. Nothing goes out unfunded, so no researcher is ever left unpaid halfway through.</p>
        </FromEri>
      </>
    );
  }
  if (stage === "field") {
    return (
      <>
        <p className="self-center text-[12px] font-medium text-eri-grey-10">End of round 1</p>
        <FromEri>
          <p>Kaduna is done: three markets, distributor included. Kano is behind: heavy rain slowed the first round. Singa Market, Kano&apos;s supply hub, is next.</p>
          <p>Your price and timeline stay the same.</p>
          <p className="rounded-[12px] bg-eri-amber-tint px-3.5 py-3 text-[14px] text-eri-ink">
            Before you spot it: two Kano wholesalers call your pack 12g, but the distributor they name only stocks 20g. Their prices are held out of your numbers until a researcher photographs the packs.
          </p>
        </FromEri>
        <FromYou>Good. Send yesterday&apos;s report to Kemi.</FromYou>
        <FromEri>
          <p>Sent as a view link. She can open any number and see the evidence behind it without an account.</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Chip primary onClick={() => goTo("report")}>Jump to the report</Chip>
          </div>
        </FromEri>
      </>
    );
  }
  return (
    <>
      <FromEri>
        <p>Field closed with 14 interviews across six markets and both regional hubs. Every format on the right comes from the same graded evidence, in your brand kit, so the numbers match everywhere.</p>
      </FromEri>
      <FromYou>Lead with the shelf price.</FromYou>
      <FromEri>
        <p>Done. The one-pager, deck and social cards now open with that line.</p>
      </FromEri>
      <FromEri>
        <p>Want this for your own question?</p>
      </FromEri>
      <StudyRequestForm question="" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Canvas per stage                                                     */
/* ------------------------------------------------------------------ */

type DocTab = "brief" | "proposal" | "template";

function ShapeCanvas() {
  const [tab, setTab] = useState<DocTab>("template");
  const tabs: { id: DocTab; label: string }[] = [
    { id: "brief", label: "Study brief" },
    { id: "proposal", label: "Proposal" },
    { id: "template", label: "Interview guide" },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div role="tablist" aria-label="Open documents" className="flex flex-wrap gap-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`eri-press inline-flex min-h-9 items-center gap-2 rounded-[10px] px-3 text-[14px] ${
              tab === t.id
                ? "bg-eri-white font-semibold text-eri-ink shadow-[0_1px_2px_rgb(33_31_28/8%)]"
                : "text-eri-grey-11 hover:text-eri-ink"
            }`}
          >
            <Doc size={16} />
            {t.label}
          </button>
        ))}
      </div>

      {tab === "brief" && (
        <Paper className="max-w-[720px]">
          <h2 className="font-display text-[32px] leading-tight font-semibold tracking-[-0.01em]">Study brief</h2>
          <dl className="mt-6 grid gap-5 text-[15px] leading-relaxed">
            <div>
              <dt className="text-[13px] font-medium text-eri-grey-10">Decision this informs</dt>
              <dd>Whether to act on distributor, wholesale or shop pricing in the North West, and where rivals are winning.</dd>
            </div>
            <div>
              <dt className="text-[13px] font-medium text-eri-grey-10">Key questions</dt>
              <dd>
                <ol className="list-decimal pl-5">
                  <li>What does the 12g pack sell for on the shelf?</li>
                  <li>Where in the chain is margin added?</li>
                  <li>How do the two main rivals price at each link?</li>
                  <li>Which pack sizes are actually moving?</li>
                </ol>
              </dd>
            </div>
            <div>
              <dt className="text-[13px] font-medium text-eri-grey-10">Where</dt>
              <dd>Kaduna and Kano: three markets in each, including each state&apos;s supply hub.</dd>
            </div>
          </dl>
        </Paper>
      )}

      {tab === "proposal" && (
        <Paper className="max-w-[720px]">
          <h2 className="font-display text-[32px] leading-tight font-semibold tracking-[-0.01em]">Proposal and quote</h2>
          <table className="mt-6 w-full text-[15px]">
            <tbody className="divide-y divide-eri-grey-4">
              <tr><td className="py-3 text-eri-grey-11">Method</td><td className="py-3 text-right">Referral chain: shop, wholesaler, distributor</td></tr>
              <tr><td className="py-3 text-eri-grey-11">Interviews</td><td className="py-3 text-right">{study.interviews} across {study.markets} markets</td></tr>
              <tr><td className="py-3 text-eri-grey-11">Fieldwork</td><td className="py-3 text-right">Two rounds per state</td></tr>
              <tr><td className="py-3 font-semibold">Quote</td><td className="py-3 text-right font-semibold">[TOTAL], billed on completed interviews only</td></tr>
            </tbody>
          </table>
        </Paper>
      )}

      {tab === "template" && (
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_280px]">
          <Paper>
            <h2 className="font-display text-[32px] leading-tight font-semibold tracking-[-0.01em]">Interview guide</h2>
            <p className="mt-2 text-[15px] text-eri-grey-11">What the researcher sees at every business. One guide, three chain links.</p>
            <ol className="mt-6 divide-y divide-eri-grey-4 border-y border-eri-grey-4 text-[15px]">
              {[
                ["Link in the chain", "Distributor, wholesaler or shop", null],
                ["Pack size as printed", "Write 20g if it says 20g", "Photo of pack"],
                ["What they pay, and per what", "Carton, roll or unit", null],
                ["What they sell for, and per what", "Carton, roll or unit", null],
                ["Who do you buy from?", "The next interview in the chain", null],
                ["Normal price, promo or recent change?", "If promo: the exact offer", null],
              ].map(([q, hint, proof]) => (
                <li key={q} className="flex items-start justify-between gap-4 py-3.5">
                  <div>
                    <p className="font-medium">{q}</p>
                    <p className="text-[14px] text-eri-grey-10">{hint}</p>
                  </div>
                  {proof && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-eri-proof-tint px-2.5 py-0.5 text-[12px] font-semibold text-eri-proof">
                      <Camera size={13} />
                      {proof}
                    </span>
                  )}
                </li>
              ))}
            </ol>
            <p className="mt-5 text-[14px] text-eri-grey-11">
              Built in: never ask one person for the whole chain. Every answer is recorded with consent; a price with no photo is kept, and graded verbal.
            </p>
          </Paper>

          <div className="mx-auto w-[280px] self-start rounded-[40px] bg-eri-ink p-2.5" aria-label="Phone preview of the collection template" role="img">
            <div className="flex min-h-[520px] flex-col gap-3 rounded-[32px] bg-eri-paper p-5 text-[13px]">
              <p className="font-semibold">Market 2 of 3, shop</p>
              <div className="grid grid-cols-3 gap-2">
                <div className="eri-photo relative aspect-square overflow-hidden rounded-[10px]">
                  <Image src={PHOTO_FIELD} alt="" fill sizes="80px" className="object-cover object-[25%_45%]" />
                </div>
                <div className="eri-photo relative aspect-square overflow-hidden rounded-[10px]">
                  <Image src={PHOTO_FIELD} alt="" fill sizes="80px" className="object-cover object-[90%_40%]" />
                </div>
                <div className="flex aspect-square items-center justify-center rounded-[10px] border-2 border-dashed border-eri-grey-8 text-eri-grey-10">
                  <Camera size={20} />
                </div>
              </div>
              <span className="text-eri-grey-10">Pack size on pack</span>
              <span className="rounded-[10px] border border-eri-grey-6 bg-eri-white px-3 py-2">12g</span>
              <span className="text-eri-grey-10">They sell at (₦, per unit)</span>
              <span className="rounded-[10px] border border-eri-grey-6 bg-eri-white px-3 py-2">100</span>
              <span className="text-eri-grey-10">Price is</span>
              <div className="grid grid-cols-3 gap-1 text-center text-[12px]">
                <span className="rounded-[8px] border border-eri-grey-6 py-1.5">Normal</span>
                <span className="rounded-[8px] border border-eri-grey-6 py-1.5">Promo</span>
                <span className="rounded-[8px] bg-eri-ink py-1.5 text-eri-paper">Changed</span>
              </div>
              <span className="mt-auto rounded-[12px] bg-eri-ink py-2.5 text-center font-semibold text-eri-paper">Submit interview</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

type FundMethod = "transfer" | "card" | "invoice";

function ApproveCanvas({ goTo }: { goTo: (s: StageId) => void }) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [method, setMethod] = useState<FundMethod>("transfer");
  const status = ["Waiting for Kemi", "Approved, awaiting funds", "Funded"][step];
  const statusStyle = [
    "bg-eri-amber-tint text-eri-amber",
    "bg-eri-amber-tint text-eri-amber",
    "bg-eri-proof-tint text-eri-proof",
  ][step];

  const methods: { id: FundMethod; label: string; note: string }[] = [
    { id: "transfer", label: "Bank transfer", note: "A dedicated account for this study" },
    { id: "card", label: "Card", note: "Naira or dollar" },
    { id: "invoice", label: "Invoice your finance team", note: "Field starts when paid" },
  ];

  return (
    <Paper className="max-w-[760px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[13px] font-medium text-eri-grey-10">Approval request</p>
          <h2 className="mt-1 font-display text-[30px] leading-tight font-semibold tracking-[-0.01em]">Creamer prices along the North West chain</h2>
        </div>
        <span className={`rounded-full px-3 py-1 text-[13px] font-semibold ${statusStyle}`} aria-live="polite">
          {status}
        </span>
      </div>

      <dl className="mt-7 grid gap-x-10 gap-y-5 text-[15px] sm:grid-cols-2">
        {[
          ["Scope", "14 interviews, 6 markets, 2 states, 3 chain links"],
          ["Timeline", "Two field rounds per state, then the report"],
          ["Spend ceiling", "[TOTAL], billed on completed interviews only"],
          ["Data setting", "Standard: only anonymous totals are reused"],
          ["Consent", "Verbal consent recorded at every interview"],
          ["Approver", study.approver],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-[13px] font-medium text-eri-grey-10">{k}</dt>
            <dd className="font-medium">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 border-t border-eri-grey-4 pt-6">
        {step === 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-[44ch] text-[14px] text-eri-grey-11">Kemi gets a link by email and WhatsApp. This is the approval as she sees it.</p>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="eri-press inline-flex min-h-12 items-center gap-2 rounded-[14px] bg-eri-ink px-5 font-semibold text-eri-paper hover:bg-eri-ink-soft"
            >
              <Check size={18} />
              Approve as Kemi
            </button>
          </div>
        )}

        {step === 1 && (
          <fieldset className="flex flex-col gap-4">
            <legend className="mb-4 font-semibold">Fund the study</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {methods.map((m) => (
                <label
                  key={m.id}
                  className={`eri-press flex cursor-pointer flex-col gap-0.5 rounded-[14px] border p-4 text-[14px] ${
                    method === m.id ? "border-eri-ink bg-eri-paper" : "border-eri-grey-6 hover:border-eri-grey-9"
                  }`}
                >
                  <input
                    type="radio"
                    name="fund"
                    value={m.id}
                    checked={method === m.id}
                    onChange={() => setMethod(m.id)}
                    className="sr-only"
                  />
                  <span className="font-semibold">{m.label}</span>
                  <span className="text-eri-grey-10">{m.note}</span>
                </label>
              ))}
            </div>
            <p className="flex items-start gap-2 rounded-[12px] bg-eri-grey-3 px-4 py-3 text-[14px] text-eri-grey-11">
              <Lock size={16} className="mt-0.5 shrink-0" />
              Researcher pay and respondent incentives are held for this study and released as each submission passes its checks. Anything unspent comes back to you at close.
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="eri-press inline-flex min-h-12 items-center rounded-[14px] bg-eri-ink px-5 font-semibold text-eri-paper hover:bg-eri-ink-soft"
              >
                Mark as paid
              </button>
            </div>
          </fieldset>
        )}

        {step === 2 && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-[15px]">Funded. Two researchers, one in each state, are booked and start tomorrow.</p>
            <button
              type="button"
              onClick={() => goTo("field")}
              className="eri-press inline-flex min-h-12 items-center rounded-[14px] bg-eri-ink px-5 font-semibold text-eri-paper hover:bg-eri-ink-soft"
            >
              Go to field
            </button>
          </div>
        )}
      </div>
    </Paper>
  );
}

function FieldCanvas() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-[30px] leading-tight font-semibold tracking-[-0.01em]">Round 1 complete</h2>
        <span className="inline-flex items-center gap-2 rounded-full bg-eri-proof-tint px-3 py-1 text-[13px] font-semibold text-eri-proof">
          <span className="h-2 w-2 rounded-full bg-eri-proof" />
          Study health: on track
        </span>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {stateProgress.map((s) => {
          const behind = s.health === "Catching up";
          const pct = Math.round((s.done / s.planned) * 100);
          return (
            <li key={s.state} className={`rounded-[16px] border p-4 ${behind ? "border-eri-amber/30 bg-eri-amber-tint/50" : "border-eri-grey-5 bg-eri-white"}`}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold">{s.state}</span>
                <span className={`text-[13px] font-semibold ${behind ? "text-eri-amber" : "text-eri-grey-11"}`}>{s.health}</span>
              </div>
              <p className="mt-1 text-[13px] text-eri-grey-10">{s.done} of {s.planned} interviews</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-eri-grey-4" role="img" aria-label={`${pct}% complete`}>
                <div className={`h-full rounded-full ${behind ? "bg-eri-amber" : "bg-eri-ink"}`} style={{ width: `${pct}%` }} />
              </div>
            </li>
          );
        })}
      </ul>

      <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Paper className="!p-7">
          <h3 className="font-semibold">Yesterday</h3>
          <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-[15px] leading-relaxed">
            <li>Kaduna complete: three shops, three wholesalers and the Central Market distributor</li>
            <li>Your 12g pack sells at ₦{SHELF_PRICE} a unit in all five markets so far</li>
            <li>The distributor&apos;s ₦15,900 carton price matches what two wholesalers say they pay</li>
            <li>Heavy rain slowed the first Kano round</li>
          </ul>
          <h3 className="mt-6 font-semibold">Today</h3>
          <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-[15px] leading-relaxed">
            <li>Singa Market, Kano&apos;s supply hub: shop, wholesaler and distributor</li>
            <li>Photograph the packs behind the 12g and 20g conflict</li>
          </ul>
        </Paper>

        <section aria-labelledby="feed-title" className="flex flex-col gap-3">
          <h3 id="feed-title" className="font-semibold">Latest from the field</h3>
          <ul className="divide-y divide-eri-grey-4 overflow-hidden rounded-[16px] border border-eri-grey-5 bg-eri-white">
            {evidenceFeed.map((e) => (
              <li key={`${e.place}-${e.value}`} className="flex items-center gap-4 p-3.5">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {e.value} <span className="font-normal text-eri-grey-11">· {e.stage.toLowerCase()} · {e.place}</span>
                  </p>
                  <p className="flex items-center gap-1 text-[13px] text-eri-grey-10">
                    <Pin size={13} />
                    {e.note}
                  </p>
                </div>
                <GradeChip grade={e.grade} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

const accents = [
  { name: "Red", value: "#c8102e" },
  { name: "Blue", value: "#1d4ed8" },
  { name: "Green", value: "#1f7a4d" },
  { name: "Black", value: "#141414" },
];

const formats = ["One-pager", "Slide deck", "Full report", "Web page", "Social cards", "Highlight reel"] as const;
type Format = (typeof formats)[number];

function ReportCanvas() {
  const [accent, setAccent] = useState(accents[0].value);
  const [format, setFormat] = useState<Format>("One-pager");
  const max = Math.max(...markup.map((m) => m.value));

  return (
    <div className="grid gap-6 xl:grid-cols-[220px_minmax(0,1fr)]">
      <aside aria-label="Brand kit" className="flex flex-col gap-5 self-start rounded-[16px] border border-eri-grey-5 bg-eri-white p-5">
        <h3 className="font-semibold">Your brand kit</h3>
        <div className="flex h-12 items-center justify-center rounded-[10px] border border-dashed border-eri-grey-7 text-[13px] text-eri-grey-10">[YOUR LOGO]</div>
        <fieldset>
          <legend className="text-[13px] font-medium text-eri-grey-10">Accent</legend>
          <div className="mt-2 flex gap-2.5">
            {accents.map((a) => (
              <label key={a.value} className="cursor-pointer">
                <input type="radio" name="accent" value={a.value} checked={accent === a.value} onChange={() => setAccent(a.value)} className="peer sr-only" />
                <span className="sr-only">{a.name}</span>
                <span
                  aria-hidden="true"
                  className="block h-8 w-8 rounded-full ring-offset-2 ring-offset-eri-white transition-shadow peer-checked:ring-2 peer-checked:ring-eri-ink peer-focus-visible:ring-2 peer-focus-visible:ring-eri-grey-9"
                  style={{ background: a.value }}
                />
              </label>
            ))}
          </div>
        </fieldset>
        <div className="text-[14px]">
          <p className="text-[13px] font-medium text-eri-grey-10">Tone</p>
          <p>Plain, for leadership</p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col gap-5">
        <div role="tablist" aria-label="Report formats" className="flex flex-wrap gap-1">
          {formats.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={format === f}
              onClick={() => setFormat(f)}
              className={`eri-press min-h-9 rounded-[10px] px-3 text-[14px] ${
                format === f ? "bg-eri-ink font-semibold text-eri-paper" : "text-eri-grey-11 hover:text-eri-ink"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {format === "One-pager" ? (
          <article className="max-w-[760px] rounded-[4px] bg-eri-white p-10 font-sans shadow-[0_1px_2px_rgb(33_31_28/6%),0_14px_40px_rgb(33_31_28/10%)]">
            <div className="flex items-center justify-between text-[12px] text-eri-grey-10">
              <span className="font-semibold tracking-[0.06em]">[YOUR LOGO]</span>
              <span>North West price trace, final</span>
            </div>
            <h2 className="mt-6 text-[32px] leading-[1.12] font-bold tracking-[-0.02em] text-[#141414]">
              Your 12g pack sells at ₦{SHELF_PRICE} in five of the six markets we visited. Most of the margin is made in the shop.
            </h2>
            <div className="mt-8 flex flex-col gap-3" role="img" aria-label="Markup added at each link, your 12g pack: wholesale in Kaduna under 3 percent, wholesale in Kano about 7 percent, shops in Kaduna 11 to 18 percent, shops in Kano 25 percent">
              <p className="text-[13px] font-semibold text-[#333]">Markup added at each link, your 12g pack</p>
              {markup.map((m, i) => (
                <div key={m.link} className="grid grid-cols-[120px_minmax(0,1fr)_72px] items-center gap-3 text-[14px]">
                  <span className="text-[#555]">{m.link}</span>
                  <span className="h-5 rounded-[3px]" style={{ width: `${Math.max((m.value / max) * 100, 3)}%`, background: accent, opacity: 0.4 + i * 0.3 }} />
                  <span className={i === markup.length - 1 ? "font-bold" : ""}>{m.label}</span>
                </div>
              ))}
            </div>
            <p className="mt-8 max-w-[62ch] text-[15px] leading-relaxed text-[#333]">
              Two hubs feed the region: Central Market in Kaduna and Singa Market in Kano. At Singa, Kano&apos;s hub, shops sell mostly by the roll. Kano moves more pack sizes, including the only 350g pack seen. One rival&apos;s supply route could not be traced in either state. Based on 14 interviews across six markets.
            </p>
            <div className="mt-8 flex justify-between border-t border-[#eee] pt-4 text-[12px] text-eri-grey-10">
              <span>Every number links to its interview, market and grade.</span>
              <span className="inline-flex items-center gap-1 font-semibold text-eri-proof"><Shield size={13} />Verified by Eri</span>
            </div>
          </article>
        ) : (
          <div className="max-w-[760px] rounded-[16px] border border-dashed border-eri-grey-7 p-8">
            <p className="font-semibold">{format}</p>
            <p className="mt-1 text-[15px] text-eri-grey-11">
              Drafted from the same verified dataset and brand kit as the one-pager. In this prototype only the one-pager is drawn in full.
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Chip>Send to Canva</Chip>
          <Chip>Download</Chip>
          <Chip primary>Share link</Chip>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The room                                                             */
/* ------------------------------------------------------------------ */

export function StudyRoom({ question }: { question?: string }) {
  const [stage, setStage] = useState<StageId>("shape");
  const asked = question?.trim() || undefined;
  const stageIndex = stages.findIndex((s) => s.id === stage);

  return (
    <div className="eri-app flex min-h-dvh flex-col bg-eri-paper text-eri-ink lg:h-dvh">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-eri-grey-5 bg-eri-white px-4 py-3 sm:px-6">
        <Link href="/studies" aria-label="Eri" className="shrink-0">
          <Image src="/logo/header/reworked-logo-orange.svg" alt="Eri" width={186} height={32} className="h-6 w-auto" />
        </Link>
        <p className="min-w-0 truncate text-[15px] font-semibold">{study.title}</p>

        <nav aria-label="Study stages" className="order-last w-full sm:order-none sm:ml-auto sm:w-auto">
          <ol className="flex items-center gap-1 overflow-x-auto">
            {stages.map((s, i) => {
              const done = i < stageIndex;
              const current = s.id === stage;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setStage(s.id)}
                    aria-current={current ? "step" : undefined}
                    className={`eri-press inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium ${
                      current
                        ? "bg-eri-ink text-eri-paper"
                        : done
                          ? "text-eri-ink hover:bg-eri-grey-3"
                          : "text-eri-grey-10 hover:bg-eri-grey-3"
                    }`}
                  >
                    {done ? <Check size={14} /> : <span className="w-3.5 text-center">{i + 1}</span>}
                    {s.label}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <button type="button" className="eri-press hidden min-h-9 items-center gap-2 rounded-full border border-eri-grey-6 px-3.5 text-[13px] font-medium hover:border-eri-grey-9 sm:inline-flex">
          <Share size={15} />
          Share study
        </button>
      </header>

      <p className="border-b border-eri-grey-5 bg-eri-amber-tint/60 px-4 py-2 text-[13px] text-eri-ink sm:px-6">{EXAMPLE_NOTE}</p>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <nav aria-label="Study file" className="hidden w-[248px] shrink-0 flex-col gap-1 overflow-y-auto border-r border-eri-grey-5 bg-eri-grey-2 p-4 lg:flex">
          <p className="px-2 pb-2 text-[13px] font-semibold text-eri-grey-11">Study file</p>
          {stages.map((s, i) => {
            const docs = studyFile.filter((d) => d.stage === s.id);
            const unlocked = i <= stageIndex;
            return (
              <div key={s.id} className="flex flex-col pb-3">
                <p className={`px-2 pt-2 pb-1 text-[12px] font-semibold ${s.id === stage ? "text-eri-proof" : "text-eri-grey-10"}`}>{s.label}</p>
                {docs.map((d) => {
                  const status = i < stageIndex ? "Signed off" : d.status;
                  return (
                    <span
                      key={d.name}
                      className={`flex items-center justify-between gap-2 rounded-[8px] px-2 py-1.5 text-[14px] ${unlocked ? "text-eri-ink" : "text-eri-grey-8"}`}
                    >
                      <span className="truncate">{d.name}</span>
                      {unlocked && (
                        <span className={`shrink-0 text-[12px] ${i === stageIndex ? "font-medium text-eri-proof" : "text-eri-grey-10"}`}>
                          {status}
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            );
          })}
          <div className="mt-auto rounded-[12px] bg-eri-white p-3 text-[13px] shadow-[0_1px_2px_rgb(33_31_28/6%)]">
            <p className="font-semibold">Study funds</p>
            <p className="mt-0.5 text-eri-grey-10">Released to researchers as completed interviews come in</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-eri-grey-4">
              <div className="h-full rounded-full bg-eri-proof" style={{ width: stage === "shape" || stage === "approve" ? "0%" : stage === "field" ? "62%" : "100%" }} />
            </div>
          </div>
        </nav>

        <section aria-label="Conversation with Eri" className="flex w-full shrink-0 flex-col border-b border-eri-grey-5 bg-eri-white lg:w-[420px] lg:border-r lg:border-b-0">
          <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-5 sm:p-6">
            <Conversation stage={stage} question={asked} goTo={setStage} />
          </div>
          <form className="border-t border-eri-grey-5 p-4" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="message" className="sr-only">Message Eri</label>
            <div className="flex items-end gap-2 rounded-[18px] border border-eri-grey-6 bg-eri-paper p-2 focus-within:border-eri-grey-9">
              <textarea id="message" rows={1} placeholder="Tell Eri what to change" className="min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-[15px] outline-none placeholder:text-eri-grey-10" />
              <button type="submit" aria-label="Send" className="eri-press flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-eri-ink text-eri-paper hover:bg-eri-ink-soft">
                <Send size={18} />
              </button>
            </div>
          </form>
        </section>

        <main id="main-content" className="min-w-0 flex-1 overflow-y-auto bg-eri-grey-2 p-5 sm:p-8">
          {stage === "shape" && <ShapeCanvas />}
          {stage === "approve" && <ApproveCanvas goTo={setStage} />}
          {stage === "field" && <FieldCanvas />}
          {stage === "report" && <ReportCanvas />}
        </main>
      </div>
    </div>
  );
}
