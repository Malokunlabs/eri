import Image from "next/image";
import Link from "next/link";

import { SiteHeader } from "@/components/layout/site-header";
import { PHOTO_MARKET, PHOTO_STREET } from "@/features/research-agent/data";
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

const ledger = [
  {
    claim: "₦150 for a 35g creamer, 7% above the recommended price",
    where: "Market stall, Fagge, Kano",
    how: "Pack, price tag and shop front photographed; second visit matched",
    crop: "70% 60%",
    src: PHOTO_MARKET,
  },
  {
    claim: "“Customers want cash, not transfers, after 4pm”",
    where: "POS agent, Aba",
    how: "Recorded with consent, translated from Igbo, quote tied to its clip",
    crop: "50% 72%",
    src: PHOTO_STREET,
  },
  {
    claim: "6 of 10 pharmacies had the product on the shelf",
    where: "Mystery shop, Lekki",
    how: "Receipt and shelf photo for every visit",
    crop: "22% 55%",
    src: PHOTO_MARKET,
  },
];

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
          src={PHOTO_MARKET}
          alt="A busy roadside market in black and white, traders and buyers between parked motorcycles"
          fill
          sizes="(min-width: 1096px) 1032px, 100vw"
          className="object-cover object-[50%_45%]"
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
            style={{ ["--eri-draw-length" as string]: "760" }}
            d="M640 262c40-34 128-38 170-6 34 26 24 76-28 98-60 26-150 18-176-18-18-26-6-52 26-70M760 238l22-74"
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
          <span className="font-display text-[34px] leading-none font-semibold text-eri-ink">₦150</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-eri-proof-tint px-2.5 py-1 text-[12px] font-semibold text-eri-proof">
            <Shield size={14} />
            Verified
          </span>
        </div>
        <p className="mt-2 text-[14px] leading-snug text-eri-grey-11">
          Retail price, 35g creamer. Market stall, Fagge, Kano. 10:42, researcher ERI-4821.
        </p>
      </div>
      <figcaption className="sr-only">
        An example of a verified answer, pinned to the photograph it came from.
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
                placeholder="Are retailers in the North West selling our 35g creamer above the recommended ₦140?"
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
            <p className="text-[14px] text-eri-grey-10">Sample entries from three kinds of study</p>
          </div>
          <ul className="mt-10 divide-y divide-eri-grey-5 border-y border-eri-grey-5">
            {ledger.map((row) => (
              <li key={row.claim} className="grid gap-4 py-6 sm:grid-cols-[120px_minmax(0,1fr)_auto] sm:items-center sm:gap-8">
                <div className="eri-photo relative aspect-[4/3] w-[120px] overflow-hidden rounded-[10px]">
                  <Image
                    src={row.src}
                    alt=""
                    fill
                    sizes="120px"
                    className="object-cover grayscale"
                    style={{ objectPosition: row.crop }}
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-[22px] leading-snug font-semibold">{row.claim}</p>
                  <p className="mt-1.5 text-[15px] text-eri-grey-11">
                    {row.where}. {row.how}.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-eri-proof-tint px-3 py-1 text-[13px] font-semibold text-eri-proof sm:self-center">
                  <Shield size={15} />
                  Verified
                </span>
              </li>
            ))}
          </ul>
        </section>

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
{`eri.get_quote      → 180 stops, 10 days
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
