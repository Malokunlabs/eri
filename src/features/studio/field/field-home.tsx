"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { idb, type CachedStudy } from "@/features/studio/field/store";
import { syncQueue } from "@/features/studio/field/sync";
import { TodaysWords } from "@/features/studio/field/todays-words";
import { useOnline, useServiceWorker } from "@/features/studio/field/use-field";
import { templateByKey } from "@/features/studio/templates";
import type { Agent, Place, Study } from "@/features/studio/types";
import { btn, Notice, Wordmark } from "@/features/studio/ui";
import { supabaseBrowser } from "@/lib/supabase/client";

type Me = Pick<Agent, "id" | "name" | "badge_code" | "workspace_id"> & { workspace?: string };

export function FieldHome() {
  useServiceWorker();
  const online = useOnline();
  const [me, setMe] = useState<Me | null>(null);
  const [studies, setStudies] = useState<CachedStudy[]>([]);
  const [waiting, setWaiting] = useState(0);
  const [problems, setProblems] = useState<string[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "signed-out">("loading");
  const [syncing, setSyncing] = useState(false);
  const [note, setNote] = useState("");
  const [card, setCard] = useState<string | null>(null);

  const refreshQueue = useCallback(async () => {
    const q = await idb.queue();
    setWaiting(q.length);
    setProblems(q.map((x) => x.error).filter(Boolean) as string[]);
  }, []);

  const load = useCallback(async () => {
    const cachedMe = await idb.getMeta<Me>("me");
    if (cachedMe) setMe(cachedMe);
    setStudies(await idb.allStudies());
    await refreshQueue();

    if (!navigator.onLine) {
      setState(cachedMe ? "ready" : "signed-out");
      return;
    }
    const sb = supabaseBrowser();
    const { data: auth } = await sb.auth.getUser();
    if (!auth.user) {
      setState("signed-out");
      return;
    }
    const { data: agent } = await sb.from("agents").select("id, name, badge_code, workspace_id").eq("user_id", auth.user.id).maybeSingle();
    if (!agent) {
      setState("signed-out");
      return;
    }
    const { data: asg } = await sb.from("assignments").select("place_id, study_id").eq("agent_id", agent.id);
    const studyIds = Array.from(new Set((asg ?? []).map((a) => a.study_id)));
    const placeIds = (asg ?? []).map((a) => a.place_id);
    const [{ data: st }, { data: pl }] = await Promise.all([
      studyIds.length ? sb.from("studies").select("*").in("id", studyIds).eq("status", "live") : Promise.resolve({ data: [] }),
      placeIds.length ? sb.from("places").select("*").in("id", placeIds) : Promise.resolve({ data: [] }),
    ]);
    const fresh: CachedStudy[] = ((st ?? []) as Study[]).map((s) => ({
      study: s,
      places: ((pl ?? []) as Place[]).filter((p) => p.study_id === s.id),
      agentId: agent.id,
      fieldGuide: templateByKey(s.template_key)?.fieldGuide ?? [],
      cachedAt: new Date().toISOString(),
    }));
    await idb.clearStudies();
    await Promise.all(fresh.map((c) => idb.putStudy(c)));
    const nextMe = { ...agent };
    await idb.setMeta("me", nextMe);
    setMe(nextMe);
    setStudies(fresh);
    setState("ready");
  }, [refreshQueue]);

  const sync = useCallback(async () => {
    setSyncing(true);
    setNote("");
    const r = await syncQueue();
    setSyncing(false);
    await refreshQueue();
    if (r.sent) setNote(`${r.sent} interview${r.sent === 1 ? "" : "s"} sent.`);
  }, [refreshQueue]);

  useEffect(() => {
    // Loading from the phone's store and the network is a side effect by nature.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  useEffect(() => {
    if (online && waiting > 0 && !syncing) {
      // Send queued work automatically as soon as signal returns.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      sync();
    }
  }, [online, waiting, syncing, sync]);

  if (state === "loading") return <Frame><p className="text-[15px] text-eri-grey-10">Opening your studies…</p></Frame>;

  if (state === "signed-out") {
    return (
      <Frame>
        <h1 className="font-display text-[28px] font-semibold">Open your invite link</h1>
        <p className="mt-3 text-[15px] text-eri-grey-11">
          Your study owner sends each field agent a private link. Open it on this phone once and your studies will appear here, even without data.
        </p>
      </Frame>
    );
  }

  return (
    <Frame online={online}>
      {me && (
        <div className="rounded-[18px] bg-eri-ink p-4 text-eri-paper">
          <p className="text-[12px] font-semibold tracking-wide text-eri-grey-8 uppercase">{card ? "Eri agent" : "Field researcher"}</p>
          <p className="mt-1 font-display text-[24px] font-semibold">{me.name}</p>
          <div className="mt-3 flex items-end justify-between gap-3">
            <div>
              <p className="text-[12px] text-eri-grey-8">{card ? "ID card" : "Badge"}</p>
              <p className="text-[18px] font-semibold tracking-wider">{card ?? me.badge_code}</p>
            </div>
            <p className="text-right text-[12px] text-eri-grey-8">{card ? "Traders" : "Respondents"} can check you at<br /><span className="font-semibold text-eri-paper">useeri.com/check</span></p>
          </div>
        </div>
      )}

      <TodaysWords online={online} onCard={setCard} />

      <div className="mt-5 flex items-center justify-between gap-3 rounded-[14px] border border-eri-grey-5 bg-eri-white p-3">
        <div>
          <p className="text-[15px] font-semibold">{waiting === 0 ? "Everything is sent" : `${waiting} waiting to send`}</p>
          <p className="text-[12px] text-eri-grey-10">{online ? "Connected" : "No connection. Work is saved on this phone."}</p>
        </div>
        {waiting > 0 && <button type="button" onClick={sync} disabled={!online || syncing} className={btn.secondary}>{syncing ? "Sending" : "Send now"}</button>}
      </div>
      {note && <div className="mt-3"><Notice tone="ok">{note}</Notice></div>}
      {problems.length > 0 && <div className="mt-3"><Notice tone="error">Some interviews could not be sent: {problems[0]}</Notice></div>}

      <h2 className="mt-8 font-display text-[22px] font-semibold">Your studies</h2>
      {studies.length === 0 ? (
        <p className="mt-2 text-[15px] text-eri-grey-11">No live studies yet. When your owner launches a study and assigns you a place, it appears here.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-3">
          {studies.map((c) => (
            <li key={c.study.id}>
              <Link href={`/f/s/${c.study.id}`} className="block rounded-[16px] border border-eri-grey-5 bg-eri-white p-4 active:bg-eri-grey-2">
                <p className="text-[17px] font-semibold">{c.study.title}</p>
                <p className="mt-1 text-[13px] text-eri-grey-10">{c.places.map((p) => p.market || p.area || p.state).join(" · ")}</p>
                <span className={`${btn.primary} mt-3 w-full`}>Start an interview</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Frame>
  );
}

export function Frame({ children, online }: { children: React.ReactNode; online?: boolean }) {
  return (
    <div className="eri-app min-h-dvh bg-eri-paper text-eri-ink">
      <header className="flex h-14 items-center justify-between border-b border-eri-grey-5 px-4">
        <Wordmark href="/f" label="Field" />
        {online !== undefined && (
          <span className={`inline-flex items-center gap-1.5 text-[12px] font-semibold ${online ? "text-eri-proof" : "text-eri-amber"}`}>
            <span className={`h-2 w-2 rounded-full ${online ? "bg-eri-proof" : "bg-eri-amber"}`} />
            {online ? "Online" : "Offline"}
          </span>
        )}
      </header>
      <main className="mx-auto w-full max-w-[520px] px-4 py-6">{children}</main>
    </div>
  );
}
