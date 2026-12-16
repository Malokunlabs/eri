"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import type { CardStatus } from "@/features/agent-check/admin";
import { btn, Notice } from "@/features/studio/ui";
import { supabaseBrowser } from "@/lib/supabase/client";

export function AgentControls({ id, status, hasCard }: { id: string; status: CardStatus | null; hasCard: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [sure, setSure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(key: string, call: () => PromiseLike<{ error: { message: string } | null }>) {
    if (sure !== key) return setSure(key);
    setBusy(true);
    const { error: err } = await call();
    setBusy(false);
    setSure(null);
    if (err) setError(err.message);
    else router.refresh();
  }
  const sb = () => supabaseBrowser();
  const setStatus = (s: CardStatus) => () => sb().rpc("eri_set_card_status", { p_agent: id, p_status: s });
  const confirm = (key: string, label: string) => (sure === key ? `Tap again: ${label.toLowerCase()}` : label);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} className={btn.primary} onClick={() => run("issue", () => sb().rpc("eri_issue_card", { p_agent: id }))}>
          {confirm("issue", hasCard ? "Reissue card (old card stops working)" : "Issue card")}
        </button>
        {status && status !== "active" && (
          <button type="button" disabled={busy} className={btn.secondary} onClick={() => run("active", setStatus("active"))}>{confirm("active", "Make active")}</button>
        )}
        {status === "active" && (
          <button type="button" disabled={busy} className={btn.secondary} onClick={() => run("suspended", setStatus("suspended"))}>{confirm("suspended", "Suspend")}</button>
        )}
        {status && status !== "revoked" && (
          <button type="button" disabled={busy} className={btn.danger} onClick={() => run("revoked", setStatus("revoked"))}>{confirm("revoked", "Revoke")}</button>
        )}
      </div>
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}
