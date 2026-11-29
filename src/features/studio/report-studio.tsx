"use client";

import { useState } from "react";

import { toCsv, type ReportInterview } from "@/features/studio/report-data";
import { ReportView } from "@/features/studio/report-view";
import type { Place, Study } from "@/features/studio/types";
import { btn, Card, field, Notice } from "@/features/studio/ui";
import { supabaseBrowser } from "@/lib/supabase/client";

type Row = ReportInterview & { ended_at: string; agent: string; flag_count: number };

export function ReportStudio({ study, places, interviews, initial, workspace, canEdit, plan }: {
  study: Study;
  places: Place[];
  interviews: Row[];
  initial: { headline: string; summary: string; shareToken: string | null };
  workspace: string;
  canEdit: boolean;
  plan: string;
}) {
  const [headline, setHeadline] = useState(initial.headline || study.question || study.title);
  const [summary, setSummary] = useState(initial.summary);
  const [token, setToken] = useState(initial.shareToken);
  const [msg, setMsg] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const shareUrl = token && typeof window !== "undefined" ? `${window.location.origin}/r/${token}` : "";

  async function save() {
    const { error } = await supabaseBrowser().from("reports").upsert({ study_id: study.id, headline, summary, updated_at: new Date().toISOString() });
    setMsg(error ? { tone: "error", text: error.message } : { tone: "ok", text: "Report saved." });
  }

  async function share(on: boolean) {
    await save();
    const { data, error } = await supabaseBrowser().rpc("set_report_sharing", { study: study.id, on_off: on });
    if (error) setMsg({ tone: "error", text: error.message });
    else setToken(on ? (data as string) : null);
  }

  function download() {
    const csv = toCsv(study.instrument.questions, places, interviews);
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${study.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-responses.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="print:col-span-2">
        <ReportView questions={study.instrument.questions} places={places} interviews={interviews} headline={headline} summary={summary} workspace={workspace} />
        {plan === "free" && <p className="mt-6 text-[12px] text-eri-grey-10">Made with Eri Studio</p>}
      </div>
      <aside className="flex flex-col gap-4 print:hidden">
        {canEdit && (
          <Card className="grid gap-3 p-5">
            <h2 className="font-display text-[20px] font-semibold">Your words</h2>
            <label className="grid gap-1 text-[13px] font-semibold">Headline
              <input className={field} value={headline} onChange={(e) => setHeadline(e.target.value)} />
            </label>
            <label className="grid gap-1 text-[13px] font-semibold">Summary
              <textarea rows={6} className={`${field} py-2`} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="What should the reader take away? Write it once the numbers settle." />
            </label>
            <button type="button" className={btn.primary} onClick={save}>Save</button>
            {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
          </Card>
        )}
        <Card className="grid gap-3 p-5">
          <h2 className="font-display text-[20px] font-semibold">Share and export</h2>
          {token ? (
            <>
              <input readOnly className={field} value={shareUrl} onFocus={(e) => e.target.select()} aria-label="Share link" />
              <button type="button" className={btn.secondary} onClick={async () => { await navigator.clipboard.writeText(shareUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>{copied ? "Copied" : "Copy link"}</button>
              {canEdit && <button type="button" className={btn.quiet} onClick={() => share(false)}>Stop sharing (the link stops working)</button>}
            </>
          ) : (
            canEdit && <button type="button" className={btn.secondary} onClick={() => share(true)}>Create a private share link</button>
          )}
          <p className="text-[12px] text-eri-grey-10">Shared reports show totals and quotes only. No respondent phone numbers, agent details or photos.</p>
          <button type="button" className={btn.secondary} onClick={download}>Download responses (CSV)</button>
          <button type="button" className={btn.secondary} onClick={() => window.print()}>Save as PDF</button>
        </Card>
      </aside>
    </div>
  );
}
