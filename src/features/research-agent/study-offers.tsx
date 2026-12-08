import Link from "next/link";

import { ArrowRight, Check } from "@/features/research-agent/icons";

// The three fixed-scope studies on /studies. Prices are not published:
// every study gets a fixed quote for its exact places and numbers.
type Offer = {
  id: string;
  name: string;
  forWho: string;
  promise: string;
  includes: string[];
  timing: string;
  ask: string;
};

const offers: Offer[] = [
  {
    id: "price-trace",
    name: "Price and shelf check",
    forWho: "Brand, trade and category teams",
    promise: "What your product really sells for, from distributor to shop, and who takes the margin.",
    includes: [
      "Three markets in one city, every link in the chain",
      "Recorded interviews and pack photos",
      "Each price graded Verified, Verbal or Held",
    ],
    timing: "Two field rounds",
    ask: "How is our product priced from distributor to shop in Kano?",
  },
  {
    id: "merchant-pulse",
    name: "Merchant pulse",
    forWho: "Fintech growth, distribution and risk teams",
    promise: "How merchants really pay, save, borrow and choose agents, asked face to face.",
    includes: [
      "500 completed merchant interviews",
      "Recruitment, incentives and quality checks",
      "Clean data with location and time on every record",
    ],
    timing: "5 to 10 working days",
    ask: "How do market traders in Lagos choose a POS agent?",
  },
  {
    id: "field-partner",
    name: "Field partner",
    forWho: "Research agencies with a Nigeria brief",
    promise: "We recruit, screen and interview to your guide, in any of Nigeria's six zones.",
    includes: [
      "Screening to your criteria, with backups",
      "Moderation in English, Pidgin or a local language",
      "Recordings and transcripts to your format",
    ],
    timing: "Quoted per brief",
    ask: "Recruit 30 keke owners in Lagos, Abuja and Enugu for interviews",
  },
];

export function StudyOffers() {
  return (
    <section id="studies" aria-labelledby="studies-heading" className="border-t border-eri-grey-5">
      <div className="mx-auto w-full max-w-[1096px] px-4 py-20 sm:px-6 lg:px-8 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="studies-heading" className="max-w-[20ch] font-display text-[34px] leading-[1.1] font-semibold tracking-[-0.02em] sm:text-[44px]">
            Three studies you can start today.
          </h2>
          <p className="max-w-[40ch] text-[15px] text-eri-grey-11">
            Every study gets a fixed quote for your exact places and numbers before anything starts.
          </p>
        </div>

        <ul className="mt-10 grid gap-5 lg:grid-cols-3">
          {offers.map((o) => (
            <li key={o.id} className="flex flex-col rounded-[20px] border border-eri-grey-6 bg-eri-white p-6">
              <p className="text-[13px] font-medium text-eri-grey-10">{o.forWho}</p>
              <h3 className="mt-1 font-display text-[26px] leading-tight font-semibold">{o.name}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-eri-grey-11">{o.promise}</p>

              <ul className="mt-5 flex flex-col gap-2 text-[14px]">
                {o.includes.map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <span className="mt-0.5 text-eri-proof"><Check size={15} /></span>
                    {line}
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-6">
                <div className="border-t border-eri-grey-4 pt-5">
                  <p className="font-display text-[22px] leading-tight font-semibold">Fixed quote before you commit</p>
                  <p className="mt-1 text-[13px] text-eri-grey-10">{o.timing}</p>
                </div>
                <Link
                  href={{ pathname: "/study", query: { q: o.ask } }}
                  className="eri-press mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[12px] bg-eri-ink px-4 text-[14px] font-semibold text-eri-paper hover:bg-eri-ink-soft"
                >
                  Get a quote
                  <ArrowRight size={16} />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
