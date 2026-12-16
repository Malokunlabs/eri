"use client";

import { useEffect, useState } from "react";

import { idb } from "@/features/studio/field/store";
import { supabaseBrowser } from "@/lib/supabase/client";

// A week of the agent's words, cached on the phone so they show offline.
// offset corrects the phone's clock to the server's.
type Words = { card: string; market: string; step: number; offset: number; words: [number, string][] };

const nowFor = (w: Words) => Date.now() / 1000 + w.offset;
const current = (w: Words) => {
  const t = nowFor(w);
  return w.words.find(([from]) => from <= t && t < from + w.step) ?? null;
};
const clock = (secs: number) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", hour: "2-digit", minute: "2-digit" }).format(new Date(secs * 1000));

export function TodaysWords({ online }: { online: boolean }) {
  const [words, setWords] = useState<Words | null>(null);
  const [, tick] = useState(0);

  useEffect(() => {
    let live = true;
    (async () => {
      const cached = await idb.getMeta<Words>("words");
      if (live && cached) setWords(cached);
      if (!online) return;
      const { data } = await supabaseBrowser().rpc("my_card_words");
      if (!live) return;
      if (!data) {
        await idb.setMeta("words", null);
        setWords(null);
        return;
      }
      const d = data as { now: number; step: number; card: string; market: string; words: [number, string][] };
      const fresh: Words = { card: d.card, market: d.market, step: d.step, offset: d.now - Date.now() / 1000, words: d.words };
      await idb.setMeta("words", fresh);
      setWords(fresh);
    })();
    const id = setInterval(() => tick((n) => n + 1), 15000);
    return () => { live = false; clearInterval(id); };
  }, [online]);

  if (!words) return null;
  const now = current(words);
  return (
    <div className="mt-4 rounded-[18px] p-4 text-white" style={{ background: "#1f6b3a" }}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12px] font-semibold tracking-wide uppercase opacity-90">Today&apos;s words</p>
        <p className="font-mono text-[12px] opacity-90">{words.card}</p>
      </div>
      {now ? (
        <>
          <p className="mt-1 font-display text-[32px] leading-tight font-semibold">{now[1]}</p>
          <p className="mt-1 text-[13px] opacity-90">Changes at {clock(now[0] + words.step)}. When a trader checks your card, tell them these words.</p>
        </>
      ) : (
        <p className="mt-1 text-[15px]">Your words have run out. Connect to data once to get a new week.</p>
      )}
    </div>
  );
}
