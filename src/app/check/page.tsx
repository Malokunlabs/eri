import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Wordmark } from "@/features/studio/ui";

export const metadata: Metadata = {
  title: "Check a field researcher",
  description: "Confirm that the person interviewing you is a real Eri field researcher, and which study they are working on today.",
  alternates: { canonical: "/check" },
};

async function lookup(form: FormData) {
  "use server";
  const code = String(form.get("code") ?? "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
  if (code) redirect(`/check/${code.startsWith("ERI-") ? code : `ERI-${code}`}`);
}

export default function CheckPage() {
  return (
    <div className="eri-app min-h-dvh bg-eri-paper px-4 py-8 text-eri-ink">
      <div className="mx-auto max-w-[460px]">
        <Wordmark href="/" />
        <h1 className="mt-10 font-display text-[34px] leading-tight font-semibold">Check a field researcher</h1>
        <p className="mt-3 text-[16px] text-eri-grey-11">Type the badge code on their phone or ID card. A real researcher will never ask you for money, a BVN, a PIN or a password.</p>
        <form action={lookup} className="mt-6 flex gap-2">
          <label htmlFor="code" className="sr-only">Badge code</label>
          <input id="code" name="code" required placeholder="ERI-4F2A9C" autoCapitalize="characters" className="min-h-12 flex-1 rounded-[12px] border border-eri-grey-6 bg-eri-white px-3 text-[17px] tracking-wider uppercase outline-none focus:border-eri-ink" />
          <button type="submit" className="eri-press min-h-12 rounded-[12px] bg-eri-ink px-5 text-[15px] font-semibold text-eri-paper">Check</button>
        </form>
      </div>
    </div>
  );
}
