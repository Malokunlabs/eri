"use client";

import { track } from "@vercel/analytics";
import { useState, type FormEvent } from "react";

import { Check } from "@/features/research-agent/icons";
import { STUDY_REQUEST_KEYS, WEB3FORMS_ENDPOINT } from "@/lib/web3forms";

type Status = "idle" | "submitting" | "sent" | "error";

// Turns interest in the study room into a request the team can act on.
// Until the agent runs live studies, every request reaches info@useeri.com.
export function StudyRequestForm({ question }: { question: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (form.get("botcheck")) return;

    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const company = String(form.get("company") ?? "").trim();
    const ask = String(form.get("question") ?? "").trim();

    if (!name || !email.includes("@") || !ask) {
      setStatus("error");
      setError("Add your name, a work email and your question.");
      return;
    }

    setStatus("submitting");
    setError("");

    const send = async (key: string) => {
      const payload = new FormData();
      payload.append("access_key", key);
      payload.append("subject", `Study request: ${ask.slice(0, 70)} [Eri]`);
      payload.append("from_name", "Eri Study Room");
      payload.append("name", name);
      payload.append("email", email);
      payload.append("replyto", email);
      payload.append(
        "message",
        [`Question: ${ask}`, `Company: ${company || "Not given"}`, `Source: /study`].join("\n"),
      );
      const res = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: payload,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || "Request failed");
    };

    try {
      // One copy per inbox; the request counts as sent if any copy lands.
      const results = await Promise.allSettled(STUDY_REQUEST_KEYS.map(send));
      if (!results.some((r) => r.status === "fulfilled")) throw new Error("Request failed");
      setStatus("sent");
      track("study_request_submitted", { hasCompany: Boolean(company) });
    } catch {
      setStatus("error");
      setError("That did not send. Email info@useeri.com and we will pick it up.");
    }
  }

  if (status === "sent") {
    return (
      <div className="flex items-start gap-3 rounded-[16px] border border-eri-grey-5 bg-eri-white p-4 text-[14px]" role="status">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-eri-proof-tint text-eri-proof">
          <Check size={14} />
        </span>
        <p>
          Got it. The Eri team will reply with a study plan and a fixed quote.
          Below is how a study runs, using a real one.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-2.5 rounded-[16px] border border-eri-grey-5 bg-eri-white p-4"
      aria-labelledby="study-request-title"
    >
      <p id="study-request-title" className="text-[14px] font-semibold">
        Get a plan and fixed quote for your question
      </p>
      <label className="sr-only" htmlFor="sr-question">Your question</label>
      <textarea
        id="sr-question"
        name="question"
        rows={2}
        defaultValue={question}
        maxLength={500}
        required
        className="resize-none rounded-[10px] border border-eri-grey-6 bg-eri-paper px-3 py-2 text-[14px] outline-none focus:border-eri-grey-9"
      />
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="sr-only" htmlFor="sr-name">Your name</label>
        <input id="sr-name" name="name" required autoComplete="name" placeholder="Your name" className="min-h-11 rounded-[10px] border border-eri-grey-6 bg-eri-paper px-3 text-[14px] outline-none placeholder:text-eri-grey-10 focus:border-eri-grey-9" />
        <label className="sr-only" htmlFor="sr-email">Work email</label>
        <input id="sr-email" name="email" type="email" required autoComplete="email" placeholder="Work email" className="min-h-11 rounded-[10px] border border-eri-grey-6 bg-eri-paper px-3 text-[14px] outline-none placeholder:text-eri-grey-10 focus:border-eri-grey-9" />
      </div>
      <label className="sr-only" htmlFor="sr-company">Company (optional)</label>
      <input id="sr-company" name="company" autoComplete="organization" placeholder="Company (optional)" className="min-h-11 rounded-[10px] border border-eri-grey-6 bg-eri-paper px-3 text-[14px] outline-none placeholder:text-eri-grey-10 focus:border-eri-grey-9" />
      <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {status === "error" && (
        <p className="text-[13px] text-eri-reject" role="alert">{error}</p>
      )}
      <button
        type="submit"
        disabled={status === "submitting"}
        className="eri-press inline-flex min-h-11 items-center justify-center rounded-[12px] bg-eri-ink px-4 text-[14px] font-semibold text-eri-paper hover:bg-eri-ink-soft disabled:opacity-60"
      >
        {status === "submitting" ? "Sending" : "Send my question"}
      </button>
      <p className="text-[12px] text-eri-grey-10">We use your details only to reply about this study.</p>
    </form>
  );
}
