"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { NIGERIAN_STATES } from "@/features/studio/nigeria";
import type { Agent, Assignment, Place, Study } from "@/features/studio/types";
import { btn, Card, Empty, field, Notice } from "@/features/studio/ui";
import { supabaseBrowser } from "@/lib/supabase/client";

export function PlacesTeam({ study, places, agents, assignments, canEdit }: {
  study: Study;
  places: Place[];
  agents: Agent[];
  assignments: Assignment[];
  canEdit: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ state: "Lagos", area: "", market: "", quota: "20", lat: "", lng: "", radius: "3000" });
  const total = places.reduce((n, p) => n + p.quota, 0);
  const assigned = new Set(assignments.map((a) => `${a.agent_id}:${a.place_id}`));

  async function addPlace(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await supabaseBrowser().from("places").insert({
      study_id: study.id,
      state: form.state,
      area: form.area.trim(),
      market: form.market.trim(),
      quota: Math.max(1, Number(form.quota) || 1),
      lat: form.lat ? Number(form.lat) : null,
      lng: form.lng ? Number(form.lng) : null,
      radius_m: Math.max(50, Number(form.radius) || 3000),
    });
    setBusy(false);
    if (error) setError(error.message);
    else {
      setForm((f) => ({ ...f, area: "", market: "", lat: "", lng: "" }));
      router.refresh();
    }
  }

  async function removePlace(id: string) {
    const { error } = await supabaseBrowser().from("places").delete().eq("id", id);
    if (error) setError(error.message.includes("foreign key") ? "This place already has interviews, so it cannot be removed." : error.message);
    else router.refresh();
  }

  async function toggle(agent: string, place: string) {
    const sb = supabaseBrowser();
    const on = assigned.has(`${agent}:${place}`);
    const { error } = on
      ? await sb.from("assignments").delete().eq("agent_id", agent).eq("place_id", place)
      : await sb.from("assignments").insert({ agent_id: agent, place_id: place, study_id: study.id });
    if (error) setError(error.message);
    else router.refresh();
  }

  function here() {
    navigator.geolocation?.getCurrentPosition(
      (p) => setForm((f) => ({ ...f, lat: p.coords.latitude.toFixed(5), lng: p.coords.longitude.toFixed(5) })),
      () => setError("Could not read your location. Type the coordinates instead."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="flex flex-col gap-6">
        {error && <Notice tone="error">{error}</Notice>}
        <section>
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display text-[24px] font-semibold">Places</h2>
            <p className="text-[14px] text-eri-grey-10">{places.length} places · {total} interviews planned</p>
          </div>
          {places.length === 0 ? (
            <div className="mt-4"><Empty title="Where should agents go?" body="Add each market, street or area with how many interviews you need there. Add the coordinates to flag interviews done somewhere else." /></div>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {places.map((p) => (
                <li key={p.id}>
                  <Card className="p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-[15px] font-semibold">{p.market || p.area || p.state}</p>
                        <p className="text-[13px] text-eri-grey-10">
                          {[p.area, p.state].filter(Boolean).join(", ")} · {p.quota} interviews
                          {p.lat != null ? ` · within ${(p.radius_m / 1000).toFixed(1)} km of the pin` : " · no location check"}
                        </p>
                      </div>
                      {canEdit && study.status !== "closed" && <button type="button" className={btn.quiet} onClick={() => removePlace(p.id)}>Remove</button>}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {agents.length === 0 && <p className="text-[13px] text-eri-grey-10">No field agents yet. <Link href="/studio/team" className="font-semibold underline">Invite your team</Link>.</p>}
                      {agents.map((a) => {
                        const on = assigned.has(`${a.id}:${p.id}`);
                        return (
                          <button
                            key={a.id}
                            type="button"
                            disabled={!canEdit}
                            onClick={() => toggle(a.id, p.id)}
                            aria-pressed={on}
                            className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold ${on ? "border-eri-ink bg-eri-ink text-eri-paper" : "border-eri-grey-6 bg-eri-white text-eri-grey-11 hover:border-eri-grey-9"}`}
                          >
                            {on ? "✓ " : "+ "}{a.name}
                          </button>
                        );
                      })}
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <aside className="flex flex-col gap-4">
        {canEdit && study.status !== "closed" && (
          <Card className="p-5">
            <h2 className="font-display text-[20px] font-semibold">Add a place</h2>
            <form onSubmit={addPlace} className="mt-4 grid gap-3">
              <select aria-label="State" className={field} value={form.state} onChange={set("state")}>
                {NIGERIAN_STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
              <input aria-label="Area or LGA" className={field} placeholder="Area or LGA, for example Surulere" value={form.area} onChange={set("area")} />
              <input aria-label="Market or street" className={field} placeholder="Market or street, for example Ojuwoye Market" value={form.market} onChange={set("market")} />
              <div className="grid grid-cols-2 gap-2">
                <label className="grid gap-1 text-[13px] font-semibold">Interviews
                  <input type="number" min={1} className={field} value={form.quota} onChange={set("quota")} />
                </label>
                <label className="grid gap-1 text-[13px] font-semibold">Radius (m)
                  <input type="number" min={50} className={field} value={form.radius} onChange={set("radius")} />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input aria-label="Latitude" className={field} placeholder="Latitude" value={form.lat} onChange={set("lat")} />
                <input aria-label="Longitude" className={field} placeholder="Longitude" value={form.lng} onChange={set("lng")} />
              </div>
              <button type="button" onClick={here} className={btn.quiet}>Use my current location</button>
              <button type="submit" disabled={busy} className={btn.primary}>{busy ? "Adding" : "Add place"}</button>
            </form>
          </Card>
        )}
        <Card className="p-5">
          <h2 className="font-display text-[20px] font-semibold">Need people on the ground?</h2>
          <p className="mt-2 text-[14px] text-eri-grey-11">
            Add Eri field agents to any place. They are vetted, trained on your template and work in the same field app, so their interviews go through the same checks as your own team&apos;s.
          </p>
          <a href={`mailto:logor@useeri.com?cc=promise@useeri.com&subject=${encodeURIComponent(`Eri field agents for ${study.title}`)}&body=${encodeURIComponent(`Study: ${study.title}\nPlaces: ${places.map((p) => `${p.market || p.area}, ${p.state} (${p.quota})`).join("; ")}\n`)}`} className={`${btn.secondary} mt-4 w-full`}>
            Request Eri field agents
          </a>
          <p className="mt-2 text-[12px] text-eri-grey-10">From ₦2,800 per completed, checked interview, incentives included. You get a fixed quote before anything is booked.</p>
        </Card>
      </aside>
    </div>
  );
}
