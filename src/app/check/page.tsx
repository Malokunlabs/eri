import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Wordmark } from "@/features/studio/ui";

export const metadata: Metadata = {
  title: "Check an Eri agent",
  description: "Confirm that the person wearing Eri merch is a real, active Eri agent. Type the code on their ID card or scan its QR code.",
  alternates: { canonical: "/check" },
};

async function lookup(form: FormData) {
  "use server";
  const code = String(form.get("code") ?? "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^ERI/, "");
  if (code) redirect(`/check/ERI-${code}?v=t`);
}

export default function CheckPage() {
  return (
    <div className="eri-app min-h-dvh bg-eri-paper px-4 py-8 text-eri-ink">
      <div className="mx-auto max-w-[460px]">
        <Wordmark href="/" label="Agent check" />
        <h1 className="mt-10 font-display text-[34px] leading-tight font-semibold">Check an Eri agent</h1>
        <p className="mt-3 text-[17px] text-eri-grey-11">
          Type the code on their ID card, or scan the QR code on it with your camera.
          <span className="mt-1 block text-[15px]">Type the code wey dey their ID card, or scan the QR.</span>
        </p>
        <form action={lookup} className="mt-6 flex gap-2">
          <label htmlFor="code" className="sr-only">Card code</label>
          <input id="code" name="code" required placeholder="ERI-4K7Q2M" autoCapitalize="characters" autoComplete="off" className="min-h-14 min-w-0 flex-1 rounded-[12px] border border-eri-grey-6 bg-eri-white px-3 text-[19px] tracking-wider uppercase outline-none focus:border-eri-ink" />
          <button type="submit" className="eri-press min-h-14 rounded-[12px] bg-eri-ink px-5 text-[16px] font-semibold text-eri-paper">Check</button>
        </form>
        <div className="mt-6 rounded-[16px] bg-eri-amber-tint p-4 text-[16px] font-semibold">
          <p>Eri agents never ask for money, PIN, BVN or password.</p>
          <p className="mt-1 text-[14px] opacity-80">Eri agent no go ever ask you for money, PIN, BVN or password.</p>
        </div>
      </div>
    </div>
  );
}
