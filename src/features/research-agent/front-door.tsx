import Image from "next/image";
import Link from "next/link";

import { SiteHeader } from "@/components/layout/site-header";
import {
  PHOTO_FIELD,
  PHOTO_FIELD_CREDIT,
  PHOTO_STREET,
  gradeLabel,
  type Grade,
} from "@/features/research-agent/data";
import { studyFaqs } from "@/features/research-agent/faq";
import { StudyOffers } from "@/features/research-agent/study-offers";
import {
  ArrowRight,
  Chat,
  Plug,
  Shield,
} from "@/features/research-agent/icons";

const exampleAsks = [
  "Interview 20 POS agents in Aba about cash shortages",
  "Mystery shop 30 pharmacies in Lagos",
  "Who has heard of our brand in Ibadan and Abeokuta?",
];

const steps = [
  { when: "Minute one", what: "You ask in plain words", who: "You" },
  { when: "Within the hour", what: "Eri drafts the brief, the method, the sample and a quote", who: "Eri" },
  { when: "Same day", what: "Your approver signs off and the study is funded", who: "You" },
  { when: "Days 1 to 10", what: "Vetted local researchers go out, paid as each answer passes its checks", who: "Field" },
  { when: "Every submission", what: "Place, time, photos and consistency are checked; doubtful answers are revisited", who: "Eri" },
  { when: "Close", what: "Report, deck and dataset, every number linked to its proof", who: "Eri" },
];

// Real entries from Eri's 2026 creamer price trace in Kaduna and Kano.
// Brands and businesses are anonymised.
const ledger: { figure: string; claim: string; how: string; grade: Grade }[] = [
  {
    figure: "₦100",
    claim: "Shelf price of a 12g creamer, in five of six markets visited",
    how: "Shops interviewed and recorded with consent; at the sixth, Kano's hub, shops sell mostly by the roll",
    grade: "verified",
  },
  {
    figure: "₦15,900",
    claim: "Distributor's carton price, Central Market, Kaduna",
    how: "Given by the distributor, and matched by what two wholesalers said they pay",
    grade: "verified",
  },
  {
    figure: "12g or 20g?",
    claim: "Two Kano wholesalers named a pack size their distributor does not stock",
    how: "Held out of the numbers until the packs are photographed",
    grade: "held",
  },
];

const ledgerGrade: Record<Grade, string> = {
  verified: "bg-eri-proof-tint text-eri-proof",
  verbal: "bg-eri-grey-4 text-eri-grey-11",
  held: "bg-eri-amber-tint text-eri-amber",
  rejected: "bg-eri-reject-tint text-eri-reject",
};

export function ProofPhotograph({
  frame = "aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9]",
  priority = true,
}: {
  frame?: string;
  priority?: boolean;
}) {
  return (
    <figure className="relative m-0">
      <div className={`eri-photo relative overflow-hidden rounded-[20px] ${frame}`}>
        <Image
          src={PHOTO_FIELD}
          alt="Two traders at a fabric stall in a Lagos market, between tall stacks of folded cloth, in black and white"
          fill
          sizes="(min-width: 1096px) 1032px, 100vw"
          className="object-cover object-[50%_60%]"
          priority={priority}
        />
        {/* The proof mark: a grease-pencil circle drawn onto the frame once. */}
        <svg
          className="pointer-events-none absolute inset-0 hidden h-full w-full sm:block"
          viewBox="0 0 1000 430"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            className="eri-draw"
            style={{ ["--eri-draw-length" as string]: "560" }}
            d="M548 226c-30-27-117-25-143 13-23 34-6 87 46 100 53 13 120-5 130-46 8-33-17-61-57-73"
            fill="none"
            stroke="var(--eri-color-coral)"
            strokeWidth="4"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
      <div
        className="eri-pin absolute bottom-4 left-4 right-4 rounded-[16px] bg-eri-paper p-4 shadow-[0_2px_4px_rgb(33_31_28/8%),0_16px_40px_rgb(33_31_28/18%)] sm:bottom-auto sm:left-auto sm:right-[6%] sm:top-[8%] sm:w-[300px]"
        style={{ animationDelay: "1200ms" }}
      >
        <div className="flex items-baseline justify-between gap-3">
          <span className="font-display text-[34px] leading-none font-semibold text-eri-ink">₦100</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-eri-proof-tint px-2.5 py-1 text-[12px] font-semibold text-eri-proof">
            <Shield size={14} />
            Verified
          </span>
        </div>
        <p className="mt-2 text-[14px] leading-snug text-eri-grey-11">
          Shelf price of a 12g creamer in five of the six markets Eri traced in Kaduna and Kano.
        </p>
      </div>
      <figcaption className="pointer-events-none absolute left-3 top-3 rounded-full sm:bottom-3 sm:top-auto bg-eri-ink/60 px-2.5 py-1 text-[11px] font-medium text-eri-paper backdrop-blur-sm">
        Photo: {PHOTO_FIELD_CREDIT}
      </figcaption>
    </figure>
  );
}

export function FrontDoor() {
  return (
    <div className="eri-app bg-eri-paper text-eri-ink">
      <SiteHeader variant="light" />

      <main id="main-content">
        <section id="ask" className="mx-auto w-full max-w-[1096px] px-4 pt-10 pb-16 sm:px-6 lg:px-8 sm:pt-16 lg:pt-20">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
            <h1 className="font-display text-[44px] leading-[1.02] font-semibold tracking-[-0.03em] sm:text-[64px] lg:text-[84px]">
              What do you need to know, and where?
            </h1>
            <p className="max-w-[52ch] text-[17px] leading-relaxed text-eri-grey-11 lg:pb-3">
              Describe it in plain words. Eri plans the study, sends vetted
              people to the places that matter, pays them, checks every answer
              and shows you the proof. You approve once and pay once.
            </p>
          </div>

          <form action="/study" method="get" className="mt-10 sm:mt-12">
            <label htmlFor="q" className="sr-only">
              What do you need to know, and where?
            </label>
            <div className="flex flex-col gap-3 rounded-[24px] border border-eri-grey-6 bg-eri-white p-3 shadow-[0_1px_2px_rgb(33_31_28/5%),0_12px_32px_rgb(33_31_28/6%)] focus-within:border-eri-grey-9 sm:flex-row sm:items-end sm:p-4">
              <textarea
                id="q"
                name="q"
                rows={2}
                required
                placeholder="How is our 12g creamer priced from distributor to shop in Kaduna and Kano?"
                className="min-h-[64px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[18px] leading-normal text-eri-ink outline-none placeholder:text-eri-grey-10"
              />
              <button
                type="submit"
                className="eri-press inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-[14px] bg-eri-ink px-5 text-[15px] font-semibold text-eri-paper hover:bg-eri-ink-soft"
              >
                Start a study
                <ArrowRight size={18} />
              </button>
            </div>
          </form>

          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Example questions">
            {exampleAsks.map((ask) => (
              <li key={ask}>
                <Link
                  href={{ pathname: "/study", query: { q: ask } }}
                  className="eri-press inline-flex min-h-10 items-center rounded-full border border-eri-grey-6 px-4 text-[14px] text-eri-grey-11 hover:border-eri-ink hover:text-eri-ink"
                >
                  {ask}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-14 sm:mt-16">
            <ProofPhotograph />
          </div>
        </section>

        <section id="how" className="border-t border-eri-grey-5 bg-eri-bone/50">
          <div className="mx-auto w-full max-w-[1096px] px-4 py-20 sm:px-6 lg:px-8 sm:py-24">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
              <h2 className="font-display text-[34px] leading-[1.1] font-semibold tracking-[-0.02em] sm:text-[44px]">
                You step in twice. Real people do the rest.
              </h2>
              <ol className="grid gap-px overflow-hidden rounded-[20px] border border-eri-grey-6 bg-eri-grey-6 sm:grid-cols-2">
                {steps.map((step) => (
                  <li key={step.when} className="flex flex-col gap-3 bg-eri-paper p-6">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[13px] font-medium text-eri-grey-10">{step.when}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${
                          step.who === "You"
                            ? "bg-eri-ink text-eri-paper"
                            : "bg-eri-grey-4 text-eri-grey-11"
                        }`}
                      >
                        {step.who}
                      </span>
                    </div>
                    <p className="text-[17px] leading-snug">{step.what}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section id="proof" className="mx-auto w-full max-w-[1096px] px-4 py-20 sm:px-6 lg:px-8 sm:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="max-w-[18ch] font-display text-[34px] leading-[1.1] font-semibold tracking-[-0.02em] sm:text-[44px]">
              Open any number and see where it came from.
            </h2>
            <p className="text-[14px] text-eri-grey-10">From a real creamer price trace in Kaduna and Kano, brands anonymised</p>
          </div>
          <ul className="mt-10 divide-y divide-eri-grey-5 border-y border-eri-grey-5">
            {ledger.map((row) => (
              <li key={row.claim} className="grid gap-3 py-6 sm:grid-cols-[180px_minmax(0,1fr)_auto] sm:items-center sm:gap-8">
                <p className="font-display text-[34px] leading-none font-semibold tracking-[-0.02em]">{row.figure}</p>
                <div className="min-w-0">
                  <p className="font-display text-[20px] leading-snug font-semibold">{row.claim}</p>
                  <p className="mt-1.5 text-[15px] text-eri-grey-11">{row.how}.</p>
                </div>
                <span className={`inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1 text-[13px] font-semibold sm:self-center ${ledgerGrade[row.grade]}`}>
                  {row.grade === "verified" && <Shield size={15} />}
                  {gradeLabel[row.grade]}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <StudyOffers />

        <section id="doors" className="mx-auto w-full max-w-[1096px] px-4 pb-20 sm:px-6 lg:px-8 sm:pb-24">
          <h2 className="font-display text-[34px] leading-[1.1] font-semibold tracking-[-0.02em] sm:text-[44px]">
            Start wherever you already work.
          </h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <div className="flex flex-col gap-4 rounded-[24px] bg-eri-ink p-7 text-eri-paper">
              <h3 className="text-[20px] font-semibold">The study room</h3>
              <p className="text-[15px] leading-relaxed text-eri-grey-7">
                Talk to Eri on one side, see the live work on the other: the
                brief your boss needs, the forms your team will use, the field
                report each evening, the evidence behind any figure.
              </p>
              <Link
                href="/study"
                className="eri-press mt-auto inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-eri-paper px-5 text-[14px] font-semibold text-eri-ink hover:bg-eri-bone"
              >
                See a study in progress
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="flex flex-col gap-4 rounded-[24px] border border-eri-grey-6 p-7">
              <h3 className="flex items-center gap-2 text-[20px] font-semibold">
                <Plug size={20} />
                From your own AI
              </h3>
              <p className="text-[15px] leading-relaxed text-eri-grey-11">
                Connect Eri to Claude, ChatGPT or your company&apos;s agent. It
                plans with you, then calls Eri when it needs people on the
                ground. Spend and consent always wait for a person.
              </p>
              <pre className="mt-auto overflow-x-auto rounded-[14px] bg-eri-grey-3 p-4 font-mono text-[12px] leading-relaxed text-eri-ink-soft">
{`eri.get_quote      → 14 interviews, 6 markets
eri.request_approval → waiting for Kemi
event ← 50 new verified stops`}
              </pre>
            </div>

            <div className="flex flex-col gap-4 rounded-[24px] border border-eri-grey-6 p-7">
              <h3 className="flex items-center gap-2 text-[20px] font-semibold">
                <Chat size={20} />
                On WhatsApp
              </h3>
              <p className="text-[15px] leading-relaxed text-eri-grey-11">
                For quick questions from small businesses: ask, approve a
                price, get answers with photos in the same chat.
              </p>
              <div className="mt-auto flex flex-col gap-2 text-[14px]">
                <span className="self-end rounded-[14px] rounded-br-[4px] bg-eri-grey-3 px-3 py-2">How much is a bag of rice in Mile 12 today?</span>
                <span className="self-start rounded-[14px] rounded-bl-[4px] bg-eri-proof-tint px-3 py-2 text-eri-ink">5 traders checked by 2pm. Photos attached.</span>
              </div>
            </div>
          </div>
        </section>

        <section id="questions" aria-labelledby="questions-heading" className="border-t border-eri-grey-5">
          <div className="mx-auto grid w-full max-w-[1096px] gap-8 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16 lg:px-8 sm:py-24">
            <h2 id="questions-heading" className="font-display text-[34px] leading-[1.1] font-semibold tracking-[-0.02em] sm:text-[44px]">
              Questions people ask first.
            </h2>
            <div className="divide-y divide-eri-grey-5 border-y border-eri-grey-5">
              {studyFaqs.map((faq) => (
                <details key={faq.question} className="group py-5">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-[18px] font-semibold [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <span aria-hidden="true" className="text-[22px] leading-none text-eri-grey-9 transition-transform duration-200 group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2 max-w-[64ch] text-[16px] leading-relaxed text-eri-grey-11">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-eri-ink text-eri-paper">
          <div className="mx-auto grid w-full max-w-[1280px] gap-12 px-5 py-20 sm:px-6 lg:px-8 sm:py-24 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-center">
            <div>
              <h2 className="max-w-[20ch] font-display text-[34px] leading-[1.1] font-semibold tracking-[-0.02em] sm:text-[44px]">
                Every researcher carries an ID anyone can check.
              </h2>
              <p className="mt-5 max-w-[56ch] text-[17px] leading-relaxed text-eri-grey-7">
                Before answering a single question, a respondent can confirm who
                is in front of them, what the study is about and what they will
                never be asked for: money, a BVN, a PIN or a password.
              </p>
            </div>
            <div className="rounded-[22px] bg-eri-paper p-2 text-eri-ink">
              <div className="flex items-center gap-4 rounded-[14px] bg-eri-white p-5">
                <div className="eri-photo relative h-16 w-16 shrink-0 overflow-hidden rounded-full">
                  <Image src={PHOTO_STREET} alt="" fill sizes="64px" className="object-cover object-[50%_70%] grayscale" />
                </div>
                <div>
                  <p className="text-[18px] font-semibold">Bala M.</p>
                  <p className="flex items-center gap-1.5 text-[14px] font-semibold text-eri-proof">
                    <Shield size={15} />
                    Certified field researcher
                  </p>
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 px-5 py-4 text-[14px]">
                <dt className="text-eri-grey-10">ID</dt>
                <dd className="text-right font-semibold">ERI-4821</dd>
                <dt className="text-eri-grey-10">Working today</dt>
                <dd className="text-right font-semibold">Kano</dd>
                <dt className="text-eri-grey-10">Check at</dt>
                <dd className="text-right font-semibold">useeri.com/check</dd>
              </dl>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
