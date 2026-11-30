import type { Metadata } from "next";
import Link from "next/link";

import { Wordmark } from "@/features/studio/ui";
import { studioConfigured } from "@/lib/supabase/env";
import { supabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Badge check", robots: { index: false, follow: false } };

type Badge = { name: string; badge: string; status: string; workspace: string; studies: string[] } | null;

export default async function BadgePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  let badge: Badge = null;
  if (studioConfigured) {
    const { data } = await (await supabaseServer()).rpc("verify_badge", { code: decodeURIComponent(code).slice(0, 20) });
    badge = (data as Badge) ?? null;
  }
  const active = badge && badge.status === "active" && badge.studies.length > 0;
  return (
    <div className="eri-app min-h-dvh bg-eri-paper px-4 py-8 text-eri-ink">
      <div className="mx-auto max-w-[460px]">
        <Wordmark href="/" />
        {badge ? (
          <div className={`mt-10 rounded-[22px] p-6 ${active ? "bg-eri-ink text-eri-paper" : "border border-eri-grey-6 bg-eri-white"}`}>
            <p className={`text-[13px] font-semibold ${active ? "text-eri-grey-8" : "text-eri-amber"}`}>{active ? "Real field researcher, working today" : "Real badge, not on a live study right now"}</p>
            <p className="mt-2 font-display text-[32px] font-semibold">{badge.name}</p>
            <p className={`mt-1 text-[15px] ${active ? "text-eri-grey-7" : "text-eri-grey-11"}`}>Badge {badge.badge} · for {badge.workspace}</p>
            {badge.studies.length > 0 && (
              <ul className="mt-4 flex flex-col gap-1 text-[15px]">
                {badge.studies.map((s) => <li key={s}>Study: {s}</li>)}
              </ul>
            )}
          </div>
        ) : (
          <div className="mt-10 rounded-[22px] border border-eri-reject/30 bg-eri-reject-tint p-6">
            <p className="font-display text-[26px] font-semibold text-eri-reject">No researcher with this badge</p>
            <p className="mt-2 text-[15px] text-eri-grey-11">Check the code again. If it still does not match, you do not have to answer any questions.</p>
          </div>
        )}
        <p className="mt-6 text-[14px] text-eri-grey-11">A real researcher will never ask you for money, a BVN, a PIN or a password. You can stop an interview at any time.</p>
        <Link href="/check" className="mt-4 inline-block text-[14px] font-semibold underline">Check another badge</Link>
      </div>
    </div>
  );
}
