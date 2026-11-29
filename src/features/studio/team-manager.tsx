"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import type { Agent } from "@/features/studio/types";
import { btn, Card, Empty, field, naira, Notice } from "@/features/studio/ui";
import { supabaseBrowser } from "@/lib/supabase/client";

type Member = { user_id: string; role: string; email: string | null };

export function TeamManager({ workspaceId, role, me, agents, members, invites, tally }: {
  workspaceId: string;
  role: "owner" | "editor" | "reviewer";
  me: string;
  agents: Agent[];
  members: Member[];
  invites: { email: string; role: string }[];
  tally: Record<string, { accepted: number; total: number }>;
}) {
  const router = useRouter();
  const canEdit = role !== "reviewer";
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [agent, setAgent] = useState({ name: "", phone: "", rate: "" });
  const [invite, setInvite] = useState({ email: "", role: "editor" });
  const origin = typeof window === "undefined" ? "https://www.useeri.com" : window.location.origin;
  const link = (a: Agent) => `${origin}/f/join/${a.invite_token}`;
  const owed = agents.reduce((n, a) => n + (tally[a.id]?.accepted ?? 0) * Number(a.pay_rate), 0);

  async function addAgent(e: FormEvent) {
    e.preventDefault();
    setError("");
    const { error } = await supabaseBrowser().from("agents").insert({
      workspace_id: workspaceId,
      name: agent.name.trim(),
      phone: agent.phone.trim() || null,
      pay_rate: Number(agent.rate) || 0,
    });
    if (error) setError(error.message);
    else {
      setAgent({ name: "", phone: "", rate: "" });
      router.refresh();
    }
  }

  async function act(fn: () => PromiseLike<{ error: { message: string } | null }>) {
    setError("");
    const { error } = await fn();
    if (error) setError(error.message);
    else router.refresh();
  }

  async function copy(a: Agent) {
    await navigator.clipboard.writeText(link(a));
    setCopied(a.id);
    setTimeout(() => setCopied(null), 2000);
  }

  async function addInvite(e: FormEvent) {
    e.preventDefault();
    await act(() => supabaseBrowser().from("member_invites").insert({ workspace_id: workspaceId, email: invite.email.trim().toLowerCase(), role: invite.role, invited_by: me }));
    setInvite({ email: "", role: "editor" });
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex flex-col gap-4">
        {error && <Notice tone="error">{error}</Notice>}
        {agents.length === 0 ? (
          <Empty title="Add your first field agent" body="Add their name and phone number, then send them their private link on WhatsApp. They are ready in under a minute." />
        ) : (
          <ul className="flex flex-col gap-3">
            {agents.map((a) => {
              const t = tally[a.id] ?? { accepted: 0, total: 0 };
              const wa = `https://wa.me/${(a.phone ?? "").replace(/\D/g, "").replace(/^0/, "234")}?text=${encodeURIComponent(`Hello ${a.name}, here is your private Eri field link. Open it on your phone and keep it to yourself: ${link(a)}`)}`;
              return (
                <li key={a.id}>
                  <Card className="p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-[16px] font-semibold">{a.name}</p>
                        <p className="text-[13px] text-eri-grey-10">
                          Badge {a.badge_code} · {a.status === "active" ? "Joined" : "Invite not opened yet"}
                          {a.phone && ` · ${a.phone}`}
                        </p>
                      </div>
                      <div className="text-right text-[13px]">
                        <p className="font-semibold">{t.accepted} accepted of {t.total}</p>
                        {Number(a.pay_rate) > 0 && <p className="text-eri-grey-10">{naira(t.accepted * Number(a.pay_rate))} owed at {naira(Number(a.pay_rate))} each</p>}
                      </div>
                    </div>
                    {canEdit && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button type="button" className={btn.secondary} onClick={() => copy(a)}>{copied === a.id ? "Link copied" : "Copy invite link"}</button>
                        {a.phone && <a href={wa} target="_blank" rel="noreferrer" className={btn.secondary}>Send on WhatsApp</a>}
                        <button type="button" className={btn.quiet} onClick={() => act(() => supabaseBrowser().rpc("reset_invite", { agent: a.id }))}>New link (old one stops working)</button>
                        <button type="button" className={btn.quiet} onClick={() => act(() => supabaseBrowser().from("agents").update({ status: "removed" }).eq("id", a.id))}>Remove</button>
                      </div>
                    )}
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
        {owed > 0 && <p className="text-[14px] text-eri-grey-11">Total owed for accepted interviews: <strong className="text-eri-ink">{naira(owed)}</strong>. Pay agents your usual way; payouts from Studio are coming.</p>}
      </div>

      <aside className="flex flex-col gap-4">
        {canEdit && (
          <Card className="p-5">
            <h2 className="font-display text-[20px] font-semibold">Add a field agent</h2>
            <form onSubmit={addAgent} className="mt-4 grid gap-3">
              <input required aria-label="Name" className={field} placeholder="Full name" value={agent.name} onChange={(e) => setAgent({ ...agent, name: e.target.value })} />
              <input aria-label="Phone" className={field} inputMode="tel" placeholder="Phone, for WhatsApp" value={agent.phone} onChange={(e) => setAgent({ ...agent, phone: e.target.value })} />
              <label className="grid gap-1 text-[13px] font-semibold">Pay per accepted interview (₦, optional)
                <input type="number" min={0} className={field} value={agent.rate} onChange={(e) => setAgent({ ...agent, rate: e.target.value })} />
              </label>
              <button type="submit" className={btn.primary}>Add agent</button>
            </form>
          </Card>
        )}
        <Card className="p-5">
          <h2 className="font-display text-[20px] font-semibold">People in this workspace</h2>
          <ul className="mt-3 flex flex-col gap-2 text-[14px]">
            {members.map((m) => (
              <li key={m.user_id} className="flex items-center justify-between gap-2">
                <span className="truncate">{m.email ?? "Member"}{m.user_id === me && " (you)"}</span>
                <span className="text-[12px] font-semibold text-eri-grey-10 capitalize">{m.role}</span>
              </li>
            ))}
            {invites.map((i) => (
              <li key={i.email} className="flex items-center justify-between gap-2 text-eri-grey-10">
                <span className="truncate">{i.email}</span>
                <span className="text-[12px]">invited · {i.role}</span>
              </li>
            ))}
          </ul>
          {role === "owner" && (
            <form onSubmit={addInvite} className="mt-4 grid gap-2">
              <input type="email" required aria-label="Email" className={field} placeholder="colleague@company.com" value={invite.email} onChange={(e) => setInvite({ ...invite, email: e.target.value })} />
              <select aria-label="Role" className={field} value={invite.role} onChange={(e) => setInvite({ ...invite, role: e.target.value })}>
                <option value="editor">Editor: builds studies and manages agents</option>
                <option value="reviewer">Reviewer: checks answers only</option>
              </select>
              <button type="submit" className={btn.secondary}>Invite</button>
              <p className="text-[12px] text-eri-grey-10">They join the next time they sign in with that email.</p>
            </form>
          )}
        </Card>
      </aside>
    </div>
  );
}
