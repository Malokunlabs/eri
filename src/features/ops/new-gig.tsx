"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import type { Gig } from "@/features/ops/model";
import { btn, field, Notice } from "@/features/studio/ui";
import { supabaseBrowser } from "@/lib/supabase/client";

const FIELDS: [name: keyof Gig & string, placeholder: string, required?: boolean][] = [
  ["ref", "Gig ID, for example GIG-LAG-SV-0151", true],
  ["title", "Gig title, for example Survey: payment apps in Lagos", true],
  ["client", "Client"],
  ["programme_ref", "Programme ID (PRG-...)"],
  ["round_ref", "Round ID (RND-...)"],
  ["gig_type", "Gig type"],
  ["place", "Place: area, state"],
  ["owner", "Owner"],
];

// Logs a new gig, or edits one when `gig` is given.
export function NewGig({ gig, onDone }: { gig?: Gig; onDone?: () => void }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    const row = { ...f, ref: f.ref.trim().toUpperCase(), spots: f.spots ? Number(f.spots) : null };
    const table = supabaseBrowser().from("ops_gigs");
    const { data, error: err } = await (gig ? table.update(row).eq("id", gig.id) : table.insert(row)).select("id").single();
    setBusy(false);
    if (err) return setError(err.code === "23505" ? "That gig ID is already logged." : err.message);
    if (gig) {
      onDone?.();
      router.refresh();
    } else router.push(`/studio/ops/${data.id}`);
  }

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      {FIELDS.map(([name, placeholder, required]) => (
        <input key={name} name={name} required={required} placeholder={placeholder} defaultValue={gig?.[name] as string | undefined} className={field} maxLength={160} />
      ))}
      <input name="spots" type="number" min={0} placeholder="Spots" defaultValue={gig?.spots ?? undefined} className={field} />
      <div className="flex items-center gap-3">
        <button type="submit" disabled={busy} className={btn.primary}>{busy ? "Saving" : gig ? "Save changes" : "Log gig"}</button>
        {error && <Notice tone="error">{error}</Notice>}
      </div>
    </form>
  );
}
