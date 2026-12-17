import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/ui/container";
import { ProofPhotograph } from "@/features/research-agent/front-door";
import { siteConfig } from "@/lib/site-config";

// The self-serve products: Ask Eri to explore evidence we already hold, Run a study to go and find out,
// and GroundAPI for software and agents that order the same fieldwork by themselves.
export function ProductsSection() {
  return (
    <section
      aria-labelledby="products-heading"
      className="eri-app overflow-x-clip bg-eri-paper text-eri-ink"
    >
      <Container className="py-16 lg:py-24">
        <h2
          id="products-heading"
          className="max-w-[22ch] font-display text-[clamp(26px,6.6vw,32px)] font-semibold leading-[1.08] tracking-[-0.02em] sm:text-[38px] lg:text-[44px]"
        >
          Find out for yourself, three ways.
        </h2>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {/* Ask Eri */}
          <article className="flex flex-col overflow-hidden rounded-[24px] bg-eri-mauve text-eri-white">
            <div className="flex flex-1 flex-col items-start p-6 sm:p-8">
              <h3 className="font-display text-[26px] font-semibold leading-[1.1] tracking-[-0.015em] sm:text-[30px]">
                Ask the real economy.
              </h3>
              <p className="mt-3 max-w-[44ch] text-[15px] leading-[1.6] text-eri-coral-light">
                Explore evidence we already hold on how Lagos merchants buy,
                sell and keep their businesses moving. Answers in seconds.
              </p>
              <Link
                target="_blank"
                href={siteConfig.askEriHref}
                className="eri-pill eri-pill--primary mt-7 min-h-11 px-4 py-2.5 text-[14px]"
              >
                Ask Eri
              </Link>
            </div>
            <div className="relative aspect-[714/434] w-full">
              <Image
                src="/images/reports/reports-image.png"
                alt="A motion-blurred street scene featuring a yellow and green vehicle"
                fill
                sizes="(max-width: 1023px) 100vw, 540px"
                className="object-cover"
              />
            </div>
          </article>

          {/* Run a study */}
          <article className="flex flex-col overflow-hidden rounded-[24px] border border-eri-grey-5 bg-eri-white">
            <div className="flex flex-1 flex-col items-start p-6 sm:p-8">
              <h3 className="font-display text-[26px] font-semibold leading-[1.1] tracking-[-0.015em] sm:text-[30px]">
                Run a study with our people on the ground.
              </h3>
              <p className="mt-3 max-w-[44ch] text-[15px] leading-[1.6] text-eri-grey-11">
                Ask something nobody has the answer to yet. Eri plans it, books
                vetted local researchers and checks every answer. You approve
                once, pay once, and open the proof behind any number.
              </p>

              <form action="/study" method="get" className="mt-7 w-full">
                <label htmlFor="home-study-q" className="sr-only">
                  What do you need to know, and where?
                </label>
                <div className="flex flex-col gap-2 rounded-[16px] border border-eri-grey-6 bg-eri-paper p-2 focus-within:border-eri-grey-9 sm:flex-row sm:items-center">
                  <input
                    id="home-study-q"
                    name="q"
                    required
                    maxLength={500}
                    placeholder="What do you need to know, and where?"
                    className="min-h-11 flex-1 bg-transparent px-3 text-[15px] text-eri-ink outline-none placeholder:text-eri-grey-10"
                  />
                  <button
                    type="submit"
                    className="eri-press inline-flex min-h-11 shrink-0 items-center justify-center rounded-[10px] bg-eri-ink px-4 text-[14px] font-semibold text-eri-paper hover:bg-eri-ink-soft"
                  >
                    Start a study
                  </button>
                </div>
              </form>
              <Link
                href="/studies"
                className="mt-4 inline-flex min-h-11 items-center text-[14px] font-medium text-eri-ink underline decoration-eri-grey-8 underline-offset-4 hover:decoration-eri-ink"
              >
                How studies work
              </Link>
            </div>
            <div className="px-3 pb-3">
              <ProofPhotograph frame="aspect-[714/434]" priority={false} />
            </div>
          </article>

          {/* GroundAPI */}
          <article className="grid overflow-hidden rounded-[24px] bg-eri-ink text-eri-paper lg:col-span-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="flex flex-col items-start p-6 sm:p-8">
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-eri-coral">
                GroundAPI
              </p>
              <h3 className="mt-3 font-display text-[26px] font-semibold leading-[1.1] tracking-[-0.015em] sm:text-[30px]">
                Let your software or AI agent order it.
              </h3>
              <p className="mt-3 max-w-[48ch] text-[15px] leading-[1.6] text-eri-grey-7">
                Plug Eri into your app, workflow or agent. Quote, book and
                collect shelf, price and presence checks from across Nigeria,
                each with photo, time and place, checked before it reaches you.
                Pay only for results that pass.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/groundapi"
                  className="eri-press inline-flex min-h-11 items-center rounded-[10px] bg-eri-paper px-4 text-[14px] font-semibold text-eri-ink hover:bg-eri-bone"
                >
                  See GroundAPI
                </Link>
                <Link
                  href="/groundapi/openapi.json"
                  className="inline-flex min-h-11 items-center text-[14px] font-medium text-eri-paper underline decoration-eri-grey-10 underline-offset-4 hover:decoration-eri-paper"
                >
                  OpenAPI file
                </Link>
              </div>
            </div>
            <div className="min-w-0 border-t border-eri-ink-soft p-6 sm:p-8 lg:border-t-0 lg:border-l">
              <p className="text-[12px] text-eri-grey-9">Example agent session</p>
              <pre className="mt-3 overflow-x-auto font-mono text-[13px] leading-[1.9] text-eri-grey-6">
                <code>
                  <span className="text-eri-paper">Is Cowbell Strawberry on shelves in Kano this week?</span>
                  {"\n"}
                  <span className="text-eri-coral">ground_quote</span>
                  {"  100 checks · Kano · due Fri\n"}
                  <span className="text-eri-coral">ground_book</span>
                  {"   approved by you · in the field\n"}
                  <span className="text-eri-coral">ground_results</span>
                  {" verified · photo · time · place"}
                </code>
              </pre>
            </div>
          </article>
        </div>
      </Container>
    </section>
  );
}
