"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { NewGig } from "@/features/ops/new-gig";
import { VALUE_LABEL, type Gate, type Gig, type GateKey, type Stage, type ValueKind } from "@/features/ops/model";
import type { AgentState } from "@/features/ops/server";
import { btn, field, Notice } from "@/features/studio/ui";
import { supabaseBrowser } from "@/lib/supabase/client";

type Result = PromiseLike<{ error: { message: string } | null }>;

// Runs a write, then refreshes the server data; shows the database's own message on failure.
function useAct() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const act = async (call: () => Result) => {
    setBusy(true);
    setError("");
    const { error: err } = await call();
    setBusy(false);
    if (err) setError(err.message);
    else router.refresh();
  };
  return { act, busy, error };
}

const when = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

export function GateRow({ gigId, gate, label, help, done }: { gigId: string; gate: GateKey; label: string; help: string; done: Gate | undefined }) {
  const { act, busy, error } = useAct();
  const [note, setNote] = useState("");
  const sb = supabaseBrowser();
  return (
    <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start">
      <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[13px] font-bold ${done ? "bg-[#1f6b3a] text-white" : "border border-eri-grey-7 text-eri-grey-9"}`}>{done ? "✓" : ""}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold">{label}</p>
        {done ? (
          <p className="text-[13px] text-eri-grey-10">
            {done.done_by_email ?? "Someone"} · {when(done.done_at)}{done.note ? ` · ${done.note}` : ""}
          </p>
        ) : (
          <p className="text-[13px] text-eri-grey-10">{help}</p>
        )}
        {!done && (
          <div className="mt-2 flex gap-2">
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note or link (optional)" className={field} maxLength={1000} />
            <button type="button" disabled={busy} className={`${btn.primary} shrink-0 whitespace-nowrap`} onClick={() => act(() => sb.from("ops_gates").insert({ gig_id: gigId, gate, note }))}>Mark done</button>
          </div>
        )}
        {error && <div className="mt-2"><Notice tone="error">{error}</Notice></div>}
      </div>
      {done && (
        <button type="button" disabled={busy} className={btn.quiet} onClick={() => act(() => sb.from("ops_gates").delete().eq("gig_id", gigId).eq("gate", gate))}>Undo</button>
      )}
    </li>
  );
}

export function AgentsPanel({ gigId, agents, options }: { gigId: string; agents: AgentState[]; options: { id: string; name: string }[] }) {
  const { act, busy, error } = useAct();
  const [pick, setPick] = useState("");
  const sb = supabaseBrowser();
  const tick = (ok: boolean, label: string) => (
    <span className={`rounded-full px-2 py-0.5 text-[12px] font-semibold ${ok ? "bg-[#e3f1e7] text-[#1f6b3a]" : "bg-eri-reject-tint text-eri-reject"}`}>{ok ? "✓" : "✕"} {label}</span>
  );
  return (
    <div>
      <ul className="divide-y divide-eri-grey-5">
        {agents.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center gap-2 py-3">
            <a href={`/studio/agents/${a.id}`} className="min-w-[160px] flex-1 font-semibold underline-offset-2 hover:underline">{a.name}<span className="ml-2 font-mono text-[12px] font-normal text-eri-grey-10">{a.card ?? "no card"}</span></a>
            {tick(a.cardActive, "Card active")}
            {tick(a.appConnected, "Field app on phone")}
            {tick(a.checked, "Test check passed")}
            <button type="button" disabled={busy} className={btn.quiet} onClick={() => act(() => sb.from("ops_gig_agents").delete().eq("gig_id", gigId).eq("agent_id", a.id))}>Remove</button>
          </li>
        ))}
        {!agents.length && <li className="py-3 text-[14px] text-eri-grey-10">No agents on this gig yet.</li>}
      </ul>
      <div className="mt-3 flex gap-2">
        <select value={pick} onChange={(e) => setPick(e.target.value)} className={field}>
          <option value="">Add an Eri agent…</option>
          {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
        <button type="button" disabled={!pick || busy} className={btn.secondary} onClick={() => act(() => sb.from("ops_gig_agents").insert({ gig_id: gigId, agent_id: pick })).then(() => setPick(""))}>Add</button>
      </div>
      {error && <div className="mt-2"><Notice tone="error">{error}</Notice></div>}
    </div>
  );
}

export function StageButtons({ gig, ready, gatesTicked }: { gig: Gig; ready: boolean; gatesTicked: number }) {
  const router = useRouter();
  const { act, busy, error } = useAct();
  const [mode, setMode] = useState<"" | "edit" | "delete" | "cancel">("");
  const [reason, setReason] = useState("");
  const gigs = () => supabaseBrowser().from("ops_gigs");
  const set = (s: Stage) => () => gigs().update({ stage: s }).eq("id", gig.id);
  const open = gig.stage === "setup" || gig.stage === "live";
  async function remove() {
    const { error: err } = await gigs().delete().eq("id", gig.id);
    if (err) return act(async () => ({ error: err }));
    router.push("/studio/ops");
  }
  return (
    <div className="flex flex-col gap-2">
      {gig.stage === "setup" && (
        <button type="button" disabled={busy || !ready} className={btn.primary} onClick={() => act(set("live"))}>
          {ready ? "Deploy agents: mark live" : "Finish every gate to deploy"}
        </button>
      )}
      {gig.stage === "live" && <button type="button" disabled={busy} className={btn.primary} onClick={() => act(set("closed"))}>Close gig</button>}
      {gig.stage === "closed" && <p className="text-[14px] text-eri-grey-11">This gig is closed.</p>}
      {gig.stage === "cancelled" && <p className="text-[14px] text-eri-grey-11">Cancelled: {gig.cancel_reason}</p>}
      {open && (
        <div className="flex flex-wrap gap-2 pt-1">
          <button type="button" className={btn.secondary} onClick={() => setMode(mode === "edit" ? "" : "edit")}>Edit details</button>
          {gig.stage === "setup" && !gatesTicked
            ? <button type="button" className={btn.secondary} onClick={() => setMode("delete")}>Delete</button>
            : <button type="button" className={btn.secondary} onClick={() => setMode("cancel")}>Cancel gig</button>}
        </div>
      )}
      {mode === "edit" && <div className="pt-2"><NewGig gig={gig} onDone={() => setMode("")} /></div>}
      {mode === "delete" && (
        <div className="flex flex-col gap-2 pt-2">
          <p className="text-[14px]">Delete {gig.ref} for good? Nothing has been ticked on it yet.</p>
          <div className="flex gap-2">
            <button type="button" disabled={busy} className={btn.primary} onClick={remove}>Yes, delete</button>
            <button type="button" className={btn.secondary} onClick={() => setMode("")}>Keep it</button>
          </div>
        </div>
      )}
      {mode === "cancel" && (
        <div className="flex flex-col gap-2 pt-2">
          <p className="text-[13px] text-eri-grey-10">A gig with gates ticked is cancelled, not deleted, so its record stays.</p>
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason, for example merged into GIG-..." className={field} maxLength={500} />
          <div className="flex gap-2">
            <button type="button" disabled={busy || reason.trim().length < 3} className={btn.primary} onClick={() => act(() => gigs().update({ stage: "cancelled", cancel_reason: reason.trim() }).eq("id", gig.id))}>Cancel gig</button>
            <button type="button" className={btn.secondary} onClick={() => setMode("")}>Back</button>
          </div>
        </div>
      )}
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}

export function IssuesAndStudy({ gigId, issues, studyId, studies }: { gigId: string; issues: string; studyId: string | null; studies: { id: string; title: string }[] }) {
  const { act, busy, error } = useAct();
  const [text, setText] = useState(issues);
  const [study, setStudy] = useState(studyId ?? "");
  return (
    <div className="flex flex-col gap-3">
      <label className="text-[13px] font-semibold text-eri-grey-11" htmlFor="study">Linked Studio study (for live counts)</label>
      <select id="study" value={study} onChange={(e) => setStudy(e.target.value)} className={field}>
        <option value="">None</option>
        {studies.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
      </select>
      <label className="text-[13px] font-semibold text-eri-grey-11" htmlFor="issues">Issues and decisions</label>
      <textarea id="issues" value={text} onChange={(e) => setText(e.target.value)} rows={4} maxLength={4000} className="rounded-[10px] border border-eri-grey-6 p-3 text-[14px] outline-none focus:border-eri-grey-9" />
      <div>
        <button type="button" disabled={busy} className={btn.secondary} onClick={() => act(() => supabaseBrowser().from("ops_gigs").update({ issues: text, study_id: study || null }).eq("id", gigId))}>Save</button>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}

export function AddValue({ gigId }: { gigId: string }) {
  const { act, busy, error } = useAct();
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    await act(() => supabaseBrowser().from("ops_values").insert({
      gig_id: gigId,
      kind: String(f.get("kind")) as ValueKind,
      qty: Number(f.get("qty") || 1),
      note: String(f.get("note") ?? ""),
    }));
    form.reset();
  }
  return (
    <form onSubmit={submit} className="mt-3 grid gap-2 sm:grid-cols-[1fr_90px_1fr_auto]">
      <select name="kind" className={field}>{(Object.keys(VALUE_LABEL) as ValueKind[]).map((k) => <option key={k} value={k}>{VALUE_LABEL[k]}</option>)}</select>
      <input name="qty" type="number" min={0} defaultValue={1} className={field} aria-label="How many" />
      <input name="note" placeholder="Note" maxLength={500} className={field} />
      <button type="submit" disabled={busy} className={btn.secondary}>Add</button>
      {error && <div className="sm:col-span-4"><Notice tone="error">{error}</Notice></div>}
    </form>
  );
}
