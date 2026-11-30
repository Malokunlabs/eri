import type { Metadata } from "next";

import { fieldAddOns, overage, plans, researchAddOns, type AddOn } from "@/features/studio/plans";
import { requireWorkspace } from "@/features/studio/server";
import { StudioShell } from "@/features/studio/shell";
import { btn, Card, PageTitle } from "@/features/studio/ui";

export const metadata: Metadata = { title: "Plans" };

export default async function PlansPage() {
  const { workspace } = await requireWorkspace();
  const upgrade = (plan: string) =>
    `mailto:logor@useeri.com?cc=promise@useeri.com&subject=${encodeURIComponent(`Upgrade ${workspace.name} to ${plan}`)}&body=${encodeURIComponent(`Workspace: ${workspace.name}\nPlan: ${plan}\nPay in naira or dollars:`)}`;
  return (
    <StudioShell workspace={workspace.name} plan={workspace.plan}>
      <PageTitle kicker="Plans" title="Pay for software, not for an agency" />
      <p className="mt-3 max-w-[62ch] text-[15px] text-eri-grey-11">Monthly, in naira or dollars. Cancel any time. Your studies and data stay yours on every plan.</p>
      <ul className="mt-8 grid gap-4 md:grid-cols-3">
        {plans.map((p) => {
          const current = workspace.plan === p.key;
          return (
            <li key={p.key}>
              <Card className={`flex h-full flex-col p-6 ${p.key === "solo" ? "border-eri-ink" : ""}`}>
                <h2 className="font-display text-[26px] font-semibold">{p.name}</h2>
                <p className="mt-1 text-[14px] text-eri-grey-11">{p.blurb}</p>
                <p className="mt-5 font-display text-[36px] leading-none font-semibold">{p.price.ngn}<span className="text-[15px] font-normal text-eri-grey-10"> / month</span></p>
                <p className="mt-1 text-[13px] text-eri-grey-10">or {p.price.usd} a month</p>
                <ul className="mt-5 flex flex-col gap-2 text-[14px]">
                  {p.lines.map((l) => <li key={l} className="flex gap-2"><span className="text-eri-proof">✓</span>{l}</li>)}
                </ul>
                <div className="mt-auto pt-6">
                  {current ? (
                    <span className={`${btn.secondary} w-full`}>Your plan</span>
                  ) : p.key === "free" ? null : (
                    <a href={upgrade(p.name)} className={`${btn.primary} w-full`}>Upgrade to {p.name}</a>
                  )}
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
      <AddOnList title="Add Eri people when you need them" body="Book Eri and GU2K field agents for any place your own team cannot reach. They work in the same field app, so their interviews pass the same checks." items={fieldAddOns} />
      <AddOnList title="Add Eri researchers" body="From Eri's 2026 rate card." items={researchAddOns} />
      <p className="mt-8 text-[14px] text-eri-grey-11"><strong className="text-eri-ink">{overage.name}:</strong> {overage.price}. {overage.note}</p>
      <p className="mt-2 text-[13px] text-eri-grey-10">Add-on prices are starting points. You get a fixed quote for your places and sample before anything is booked.</p>
    </StudioShell>
  );
}

function AddOnList({ title, body, items }: { title: string; body: string; items: AddOn[] }) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-[26px] font-semibold">{title}</h2>
      <p className="mt-1 text-[14px] text-eri-grey-11">{body}</p>
      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {items.map((a) => (
          <li key={a.name}>
            <Card className="h-full p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-[16px] font-semibold">{a.name}</p>
                <p className="text-[14px] font-semibold text-eri-grey-11">{a.price}</p>
              </div>
              <p className="mt-1 text-[14px] text-eri-grey-11">{a.note}</p>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
