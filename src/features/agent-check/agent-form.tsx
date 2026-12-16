"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import type { EriAgent } from "@/features/agent-check/admin";
import { btn, field, Notice } from "@/features/studio/ui";
import { supabaseBrowser } from "@/lib/supabase/client";

// Card photos are cropped to 5:6 and kept small so they load on slow data.
async function shrink(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  const w = 400, h = 480;
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const scale = Math.max(w / img.width, h / img.height);
  const sw = w / scale, sh = h / scale;
  canvas.getContext("2d")!.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, w, h);
  for (const q of [0.82, 0.7, 0.55]) {
    const uri = canvas.toDataURL("image/jpeg", q);
    if (uri.length < 190000) return uri;
  }
  throw new Error("That photo is too detailed. Try a plainer background.");
}

export function AgentForm({ agent, workspaces }: { agent?: EriAgent; workspaces: { id: string; name: string }[] }) {
  const router = useRouter();
  const [photo, setPhoto] = useState<string | null>(agent?.photo ?? null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    const { data, error: err } = await supabaseBrowser().rpc("eri_save_agent", {
      p_id: agent?.id ?? null,
      p_workspace: String(f.get("workspace") ?? agent?.workspace_id ?? ""),
      p_name: String(f.get("name") ?? ""),
      p_phone: String(f.get("phone") ?? ""),
      p_market: String(f.get("market") ?? ""),
      p_photo: photo === agent?.photo ? null : photo,
    });
    setBusy(false);
    if (err) return setError(err.message);
    if (agent) router.refresh();
    else router.push(`/studio/agents/${data as string}`);
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-[120px_1fr]">
      <label className="flex cursor-pointer flex-col items-center gap-2 text-[13px] font-semibold text-eri-grey-11">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- local data URI preview
          <img src={photo} alt="Agent photo" className="h-[144px] w-[120px] rounded-[12px] object-cover" />
        ) : (
          <span className="grid h-[144px] w-[120px] place-items-center rounded-[12px] border border-dashed border-eri-grey-7 bg-eri-grey-2">Add photo</span>
        )}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try { setPhoto(await shrink(file)); } catch (x) { setError((x as Error).message); }
          }}
        />
        {photo ? "Change photo" : "Face, plain background"}
      </label>
      <div className="grid gap-3">
        <input name="name" required defaultValue={agent?.name} placeholder="Full name" className={field} maxLength={120} />
        <input name="phone" defaultValue={agent?.phone ?? ""} placeholder="Phone (never shown on the check page)" className={field} maxLength={30} />
        <input name="market" defaultValue={agent?.home_market} placeholder="Home market or area, for example Tejuosho, Yaba" className={field} maxLength={120} />
        {!agent && (
          <select name="workspace" className={field} defaultValue={workspaces[0]?.id}>
            {workspaces.map((w) => <option key={w.id} value={w.id}>Studio workspace: {w.name}</option>)}
          </select>
        )}
        {error && <Notice tone="error">{error}</Notice>}
        <div>
          <button type="submit" disabled={busy} className={btn.primary}>{busy ? "Saving" : agent ? "Save changes" : "Add agent"}</button>
        </div>
      </div>
    </form>
  );
}
