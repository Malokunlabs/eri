"use client";

import { useState, type FormEvent } from "react";

import { reportAgent, shareArea } from "@/features/agent-check/actions";

export function ShareArea({ check }: { check: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "no">("idle");
  if (state === "done") return <p className="text-[14px] text-eri-grey-11">Thank you. We have your rough area (about 1 km), nothing more.</p>;
  if (state === "no") return <p className="text-[14px] text-eri-grey-11">No problem. Your check is still recorded.</p>;
  return (
    <button
      type="button"
      disabled={state === "busy"}
      className="text-left text-[14px] font-semibold underline disabled:opacity-50"
      onClick={() => {
        if (!navigator.geolocation) return setState("no");
        setState("busy");
        navigator.geolocation.getCurrentPosition(
          (p) => shareArea(check, p.coords.latitude, p.coords.longitude).then(() => setState("done")),
          () => setState("no"),
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
        );
      }}
    >
      Share my rough area to help keep agents safe (optional)
    </button>
  );
}

export function ReportForm({ code, check }: { code: string; check: string | null }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "sent" | "failed">("idle");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("busy");
    const ok = await reportAgent(code, check, String(f.get("message") ?? ""), String(f.get("phone") ?? ""));
    setState(ok ? "sent" : "failed");
  }

  if (state === "sent")
    return (
      <p className="rounded-[14px] bg-eri-white p-4 text-[15px]">
        Thank you. The Eri team has your report and will look into it today.
        <span className="mt-1 block text-eri-grey-11">We don hear you. Eri team go check am today.</span>
      </p>
    );
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="min-h-12 w-full rounded-[12px] border border-eri-grey-6 bg-eri-white text-[15px] font-semibold">
        Report this person
      </button>
    );
  return (
    <form onSubmit={submit} className="flex flex-col gap-3 rounded-[16px] border border-eri-grey-6 bg-eri-white p-4">
      <p className="text-[15px] font-semibold">What happened?</p>
      <label className="sr-only" htmlFor="message">What happened</label>
      <textarea id="message" name="message" rows={3} maxLength={1000} placeholder="For example: they asked for money or my PIN" className="rounded-[10px] border border-eri-grey-6 p-3 text-[16px] outline-none focus:border-eri-ink" />
      <label className="text-[14px] text-eri-grey-11" htmlFor="phone">Your phone number, if you want us to call you back (optional)</label>
      <input id="phone" name="phone" type="tel" maxLength={30} inputMode="tel" className="min-h-12 rounded-[10px] border border-eri-grey-6 px-3 text-[16px] outline-none focus:border-eri-ink" />
      {state === "failed" && <p className="text-[14px] text-eri-reject">That did not send. Please wait a minute and try again.</p>}
      <button type="submit" disabled={state === "busy"} className="eri-press min-h-12 rounded-[12px] bg-eri-ink text-[15px] font-semibold text-eri-paper disabled:opacity-50">
        {state === "busy" ? "Sending" : "Send report"}
      </button>
    </form>
  );
}
