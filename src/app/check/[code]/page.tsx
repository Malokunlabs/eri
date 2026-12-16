import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";

import { ReportForm, ShareArea } from "@/features/agent-check/check-extras";
import { visitorKey } from "@/features/agent-check/visitor";
import { Wordmark } from "@/features/studio/ui";
import { studioConfigured } from "@/lib/supabase/env";
import { supabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Check an Eri agent", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Result =
  | { result: "agent"; check: string; first_name: string; market: string; photo: string | null; words: string }
  | { result: "researcher"; check: string; first_name: string; workspace: string }
  | { result: "invalid"; check: string }
  | { result: "limited" };

// Link previews (WhatsApp, X, search engines) must not count as checks.
const PREVIEW = /bot|crawl|spider|preview|facebookexternalhit|whatsapp|telegram|slack|discord|linkedin|skype|embedly/i;

const GREEN = "#1f6b3a";

function Lines({ en, pcm, className = "" }: { en: string; pcm: string; className?: string }) {
  return (
    <div className={className}>
      <p>{en}</p>
      <p className="mt-1 text-[0.85em] opacity-80">{pcm}</p>
    </div>
  );
}

export default async function CheckResult({ params, searchParams }: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ v?: string }>;
}) {
  const [{ code: raw }, { v }] = await Promise.all([params, searchParams]);
  const code = decodeURIComponent(raw).toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 20);
  const preview = PREVIEW.test((await headers()).get("user-agent") ?? "");

  let res: Result = { result: "limited" };
  if (studioConfigured && !preview) {
    const { data } = await (await supabaseServer()).rpc("check_agent", {
      code,
      via: v === "t" ? "typed" : "qr",
      client: await visitorKey(),
    });
    if (data) res = data as Result;
  }
  const check = "check" in res ? res.check : null;

  return (
    <div className="eri-app min-h-dvh bg-eri-paper px-4 py-8 text-eri-ink">
      <div className="mx-auto flex max-w-[460px] flex-col gap-5">
        <Wordmark href="/" label="Agent check" />

        {preview ? (
          <div className="mt-6 rounded-[22px] bg-eri-white p-6">
            <p className="font-display text-[26px] font-semibold">Check an Eri agent</p>
            <p className="mt-2 text-[15px] text-eri-grey-11">Open this link to see if card {code} belongs to a real Eri agent.</p>
          </div>
        ) : res.result === "agent" ? (
          <div className="mt-6 overflow-hidden rounded-[22px] text-white" style={{ background: GREEN }}>
            <p className="px-6 pt-5 text-[13px] font-semibold tracking-[2px] uppercase opacity-90">✓ Valid card</p>
            {res.photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- small data URI, only shown on a valid check
              <img src={res.photo} alt={`Photo of ${res.first_name}`} width={400} height={480} className="mx-6 mt-3 aspect-[5/6] w-[calc(100%-48px)] rounded-[16px] object-cover" />
            ) : (
              <div className="mx-6 mt-3 grid aspect-[5/6] place-items-center rounded-[16px] bg-white/15 text-[14px]">No photo on file. Be careful.</div>
            )}
            <div className="px-6 pt-4 pb-5">
              <p className="font-display text-[34px] leading-tight font-semibold">{res.first_name}</p>
              {res.market && <p className="mt-1 text-[15px] opacity-90">Works in {res.market}</p>}
              <Lines className="mt-3 text-[15px] font-semibold" en="The face on this screen must be the person in front of you." pcm="The face for this screen na the person wey dey your front." />
            </div>
            <div className="bg-black/20 px-6 py-5">
              <p className="text-[13px] font-semibold tracking-[2px] uppercase opacity-90">Today&apos;s words</p>
              <p className="mt-1 font-display text-[32px] leading-tight font-semibold">{res.words}</p>
              <Lines className="mt-2 text-[15px]" en="Ask the agent to tell you today's words. If they can't, don't continue." pcm="Ask am make e talk today's words. If e no fit, no continue." />
            </div>
            <Lines className="border-t border-white/15 px-6 py-4 text-[18px] font-semibold" en="This is a real Eri agent." pcm="Na correct Eri agent be this." />
          </div>
        ) : res.result === "researcher" ? (
          <div className="mt-6 rounded-[22px] bg-eri-ink p-6 text-eri-paper">
            <p className="text-[13px] font-semibold tracking-[2px] text-eri-grey-7 uppercase">✓ Real field researcher</p>
            <p className="mt-2 font-display text-[32px] font-semibold">{res.first_name}</p>
            <Lines className="mt-2 text-[16px]" en={`Working for ${res.workspace} on a live study, using Eri Studio.`} pcm={`Na correct researcher for ${res.workspace}.`} />
          </div>
        ) : res.result === "invalid" ? (
          <div className="mt-6 rounded-[22px] border-2 border-eri-reject bg-eri-reject-tint p-6 text-eri-reject">
            <p className="text-[13px] font-semibold tracking-[2px] uppercase">✕ Not valid</p>
            <Lines className="mt-2 font-display text-[26px] leading-snug font-semibold" en="This card is not valid." pcm="This card no correct." />
            <Lines className="mt-3 text-[17px] font-semibold" en="Do not give this person money or personal details." pcm="No give am money or your details." />
          </div>
        ) : (
          <div className="mt-6 rounded-[22px] border border-eri-grey-6 bg-eri-white p-6">
            <Lines className="font-display text-[24px] font-semibold" en="Too many checks from this phone." pcm="You don check too many times." />
            <p className="mt-2 text-[15px] text-eri-grey-11">Wait a few minutes, then try again. Until then, do not give anyone money or personal details.</p>
          </div>
        )}

        {!preview && (
          <>
            <p className="text-[13px] text-eri-grey-10">Card {code}</p>
            <div className="rounded-[16px] bg-eri-amber-tint p-4 text-[16px] font-semibold text-eri-ink">
              <Lines en="Eri agents never ask for money, PIN, BVN or password." pcm="Eri agent no go ever ask you for money, PIN, BVN or password." />
            </div>
            <ReportForm code={code} check={check} />
            {check && <ShareArea check={check} />}
          </>
        )}
        <Link href="/check" className="text-[14px] font-semibold underline">Check another card</Link>
      </div>
    </div>
  );
}
