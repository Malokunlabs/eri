import type { CardStatus } from "@/features/agent-check/admin";

const STYLE: Record<CardStatus | "none", [string, string]> = {
  active: ["Active", "bg-[#e3f1e7] text-[#1f6b3a]"],
  suspended: ["Suspended", "bg-eri-amber-tint text-eri-amber"],
  revoked: ["Revoked", "bg-eri-reject-tint text-eri-reject"],
  none: ["No card", "bg-eri-grey-4 text-eri-grey-11"],
};

export function StatusPill({ status }: { status: CardStatus | null }) {
  const [label, cls] = STYLE[status ?? "none"];
  return <span className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-semibold ${cls}`}>{label}</span>;
}
