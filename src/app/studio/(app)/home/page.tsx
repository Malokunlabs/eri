import Link from "next/link";

import { CreateWorkspace } from "@/features/studio/create-workspace";
import { FirstStudyGuide } from "@/features/studio/first-study";
import { requireMember } from "@/features/studio/server";
import { StudioShell } from "@/features/studio/shell";
import { templateByKey } from "@/features/studio/templates";
import type { Study } from "@/features/studio/types";
import { btn, Card, Empty, Meter, PageTitle, StudyBadge } from "@/features/studio/ui";

export default async function StudioHome() {
  const { supabase, workspace, user } = await requireMember();

  if (!workspace) {
    return (
      <StudioShell>
        <CreateWorkspace email={user.email ?? ""} />
      </StudioShell>
    );
  }

  const [{ data: studies }, { data: places }, { data: counts }, { count: agentCount }, { count: assignedCount }] = await Promise.all([
    supabase.from("studies").select("*").eq("workspace_id", workspace.id).order("created_at", { ascending: false }),
    supabase.from("places").select("study_id, quota"),
    supabase.from("interviews").select("study_id, status"),
    supabase.from("agents").select("id", { count: "exact", head: true }).eq("workspace_id", workspace.id).neq("status", "removed"),
    supabase.from("assignments").select("agent_id", { count: "exact", head: true }),
  ]);
  const all = (studies ?? []) as Study[];
  const first = all.find((s) => s.status === "draft") ?? all[0];
  const launched = all.some((s) => s.status !== "draft");
  const firstHref = first ? `/studio/s/${first.id}` : "/studio/new";
  const guide = [
    { label: "Pick a template", body: "Start from a study that has already worked, or a blank one.", done: all.length > 0, href: "/studio/new", cta: "Choose" },
    { label: "Add the places you need", body: "Markets, streets or areas, with how many interviews in each.", done: (places ?? []).length > 0, href: `${firstHref}/places`, cta: "Add places" },
    { label: "Invite your field team", body: "Send each agent a private link on WhatsApp. No app, no password.", done: (agentCount ?? 0) > 0, href: "/studio/team", cta: "Invite" },
    { label: "Assign agents to places", body: "Tap an agent's name under each place.", done: (assignedCount ?? 0) > 0, href: `${firstHref}/places`, cta: "Assign" },
    { label: "Launch", body: "Agents see the study on their phone straight away.", done: launched, href: firstHref, cta: "Review and launch" },
  ];

  const quota = new Map<string, number>();
  (places ?? []).forEach((p) => quota.set(p.study_id, (quota.get(p.study_id) ?? 0) + p.quota));
  const done = new Map<string, number>();
  const toReview = new Map<string, number>();
  (counts ?? []).forEach((i) => {
    if (i.status !== "rejected") done.set(i.study_id, (done.get(i.study_id) ?? 0) + 1);
    if (i.status === "pending") toReview.set(i.study_id, (toReview.get(i.study_id) ?? 0) + 1);
  });

  return (
    <StudioShell workspace={workspace.name} plan={workspace.plan}>
      <PageTitle
        kicker={workspace.name}
        title="Your studies"
        actions={<Link href="/studio/new" className={btn.primary}>New study</Link>}
      />
      {!launched && workspace.role !== "reviewer" && (
        <div className="mt-8">
          <FirstStudyGuide steps={guide} />
        </div>
      )}
      <div className="mt-8">
        {all.length === 0 ? (
          launched || workspace.role === "reviewer" ? <Empty
            title="Start with a template"
            body="Each template comes with tested questions, a consent script, a field guide and a report layout. You can change all of it."
            action={<Link href="/studio/new" className={btn.primary}>Choose a template</Link>}
          /> : null
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {(studies as Study[]).map((s) => {
              const q = quota.get(s.id) ?? 0;
              const d = done.get(s.id) ?? 0;
              const r = toReview.get(s.id) ?? 0;
              return (
                <li key={s.id}>
                  <Link href={`/studio/s/${s.id}`} className="block h-full">
                    <Card className="flex h-full flex-col gap-4 p-5 transition-colors hover:border-eri-grey-8">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[12px] font-medium text-eri-grey-10">{templateByKey(s.template_key)?.name ?? "Blank study"}</p>
                          <h2 className="mt-0.5 truncate font-display text-[22px] font-semibold">{s.title}</h2>
                        </div>
                        <StudyBadge status={s.status} />
                      </div>
                      {s.question && <p className="line-clamp-2 text-[14px] text-eri-grey-11">{s.question}</p>}
                      <div className="mt-auto">
                        <div className="mb-1.5 flex justify-between text-[13px] text-eri-grey-10">
                          <span>{d} of {q || "?"} interviews</span>
                          {r > 0 && <span className="font-semibold text-eri-proof">{r} to review</span>}
                        </div>
                        <Meter value={d} max={q} />
                      </div>
                    </Card>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </StudioShell>
  );
}
