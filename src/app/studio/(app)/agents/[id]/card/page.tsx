import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import QRCode from "qrcode";

import { AGENT_FIELDS, currentCard, requireEriAdmin, type EriAgent } from "@/features/agent-check/admin";
import { PrintButton } from "@/features/agent-check/print-button";

export const metadata: Metadata = { title: "Agent card" };

// CR80 ID card, portrait: 54 x 85.6 mm. Front and back print as two pages.
const CARD = "relative flex h-[85.6mm] w-[54mm] flex-col overflow-hidden rounded-[3mm] break-after-page print:rounded-none";

export default async function AgentCardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireEriAdmin();
  const { data: row } = await supabase.from("agents").select(AGENT_FIELDS).eq("id", id).eq("source", "eri").maybeSingle();
  if (!row) redirect("/studio/agents");
  const agent = row as unknown as EriAgent;
  const card = currentCard(agent);
  if (!card || agent.card_status !== "active") redirect(`/studio/agents/${id}`);
  const qr = await QRCode.toString(`https://www.useeri.com/check/${card.code}`, {
    type: "svg",
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#211F1C", light: "#FFFFFF" },
  });

  return (
    <div className="eri-app min-h-dvh bg-eri-grey-3 p-6 text-eri-ink print:bg-white print:p-0">
      <style>{`@page { size: 54mm 85.6mm; margin: 0 } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact } }`}</style>
      <div className="mb-6 flex flex-wrap items-center gap-3 print:hidden">
        <Link href={`/studio/agents/${id}`} className="text-[14px] font-semibold text-eri-grey-11">← Back</Link>
        <PrintButton />
        <p className="text-[13px] text-eri-grey-10">Prints at real ID card size (54 x 85.6 mm), front then back. The card printer should use colour and no scaling.</p>
      </div>

      <div className="flex flex-wrap gap-6 print:block">
        <section className={`${CARD} bg-eri-ink px-[4mm] pt-[4mm] pb-[3mm] text-eri-bone`} aria-label="Card front">
          {/* eslint-disable-next-line @next/next/no-img-element -- printed asset */}
          <img src="/logo/footer/eri-logo.svg" alt="Eri" className="h-[6mm] w-auto self-start" />
          <p className="mt-[1.5mm] text-[2.6mm] font-bold tracking-[0.6mm] text-eri-coral">ERI AGENT</p>
          {agent.photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- printed data URI
            <img src={agent.photo} alt="" className="mx-auto mt-[2.5mm] h-[26mm] w-[21.6mm] rounded-[1.5mm] object-cover" />
          ) : (
            <div className="mx-auto mt-[2.5mm] h-[26mm] w-[21.6mm] rounded-[1.5mm] bg-white/10" />
          )}
          <p className="mt-[2mm] text-center font-display text-[4.2mm] leading-tight font-semibold">{agent.name}</p>
          <p className="mt-[0.8mm] text-center font-mono text-[3mm] font-semibold tracking-[0.3mm]">{card.code}</p>
          <div className="mt-auto flex items-center gap-[2mm] border-t border-white/20 pt-[2mm]">
            <div className="h-[15mm] w-[15mm] shrink-0 rounded-[1mm] bg-white" dangerouslySetInnerHTML={{ __html: qr }} />
            <p className="text-[2.3mm] leading-snug">Check say I real:<br /><b className="text-[2.7mm]">useeri.com/check</b><br />or scan the code</p>
          </div>
        </section>

        <section className={`${CARD} border border-eri-grey-6 bg-white px-[4mm] py-[4mm]`} aria-label="Card back">
          <p className="text-[2.6mm] font-bold tracking-[0.6mm] text-eri-coral">ERI AGENT</p>
          <p className="mt-[4mm] font-display text-[4.1mm] leading-snug font-semibold">I no go ever ask for your money, PIN, BVN or password.</p>
          <p className="mt-[3mm] text-[3mm] leading-snug">If anybody wey wear Eri ask you for any of these, no give am.</p>
          <p className="mt-[2mm] text-[2.6mm] leading-snug text-eri-grey-11">An Eri agent will never ask for money, a PIN, BVN or password.</p>
          <div className="mt-auto border-t border-eri-grey-5 pt-[2mm] text-[2.6mm] leading-snug">
            Report: <b>info@useeri.com</b>
            <br />or report it at useeri.com/check
          </div>
        </section>
      </div>
    </div>
  );
}
