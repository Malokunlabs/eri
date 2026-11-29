"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { btn, Card, field, Notice } from "@/features/studio/ui";
import { supabaseBrowser } from "@/lib/supabase/client";

export function CreateWorkspace({ email }: { email: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await supabaseBrowser().rpc("create_workspace", { ws_name: name.trim() });
    if (error) {
      setBusy(false);
      setError(error.message);
      return;
    }
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-[520px] py-10">
      <h1 className="font-display text-[34px] leading-tight font-semibold">Welcome to Eri Studio</h1>
      <p className="mt-3 text-[16px] text-eri-grey-11">
        Signed in as {email}. Name your workspace. It holds your studies, your field team and your data, and only people you invite can see it.
      </p>
      <Card className="mt-8 p-5">
        <form onSubmit={submit} className="flex flex-col gap-3">
          <label htmlFor="ws" className="text-[14px] font-semibold">Workspace name</label>
          <input id="ws" required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} className={field} placeholder="Your company or your own name" />
          {error && <Notice tone="error">{error}</Notice>}
          <button type="submit" disabled={busy} className={btn.primary}>{busy ? "Creating" : "Create workspace"}</button>
          <p className="text-[13px] text-eri-grey-10">Starts on the Free plan: one live study, 50 responses and three field agents.</p>
        </form>
      </Card>
    </div>
  );
}
