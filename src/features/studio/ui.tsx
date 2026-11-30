import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import type { Grade, InterviewStatus, StudyStatus } from "@/features/studio/types";

// Small, shared building blocks so every Studio screen speaks the same visual
// language as useeri.com: paper background, ink type, proof-coral accents.

export const btn = {
  primary:
    "eri-press inline-flex min-h-11 items-center justify-center gap-2 rounded-[12px] bg-eri-ink px-4 text-[14px] font-semibold text-eri-paper hover:bg-eri-ink-soft disabled:cursor-not-allowed disabled:opacity-50",
  secondary:
    "eri-press inline-flex min-h-11 items-center justify-center gap-2 rounded-[12px] border border-eri-grey-6 bg-eri-white px-4 text-[14px] font-semibold text-eri-ink hover:border-eri-grey-9 disabled:cursor-not-allowed disabled:opacity-50",
  quiet:
    "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[10px] px-2.5 text-[13px] font-semibold text-eri-grey-11 hover:bg-eri-grey-3 hover:text-eri-ink disabled:opacity-50",
  danger:
    "eri-press inline-flex min-h-11 items-center justify-center gap-2 rounded-[12px] border border-eri-reject/30 bg-eri-reject-tint px-4 text-[14px] font-semibold text-eri-reject hover:border-eri-reject disabled:opacity-50",
};

export const field =
  "min-h-11 w-full rounded-[10px] border border-eri-grey-6 bg-eri-white px-3 text-[14px] text-eri-ink outline-none placeholder:text-eri-grey-10 focus:border-eri-grey-9";

export function Card({ className = "", children, ...rest }: ComponentProps<"div">) {
  return (
    <div className={`rounded-[18px] border border-eri-grey-5 bg-eri-white ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function PageTitle({ title, kicker, actions }: { title: string; kicker?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {kicker && <p className="text-[13px] font-medium text-eri-grey-10">{kicker}</p>}
        <h1 className="font-display text-[30px] leading-[1.1] font-semibold tracking-[-0.02em] sm:text-[38px]">{title}</h1>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const statusTone: Record<StudyStatus, string> = {
  draft: "bg-eri-grey-4 text-eri-grey-11",
  live: "bg-eri-proof-tint text-eri-proof",
  closed: "bg-eri-ink text-eri-paper",
};

export function StudyBadge({ status }: { status: StudyStatus }) {
  const label = { draft: "Draft", live: "Live", closed: "Closed" }[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${statusTone[status]}`}>
      {status === "live" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-eri-proof" />}
      {label}
    </span>
  );
}

const reviewTone: Record<InterviewStatus, string> = {
  pending: "bg-eri-grey-4 text-eri-grey-11",
  accepted: "bg-eri-proof-tint text-eri-proof",
  held: "bg-eri-amber-tint text-eri-amber",
  rejected: "bg-eri-reject-tint text-eri-reject",
};

export function ReviewBadge({ status }: { status: InterviewStatus }) {
  const label = { pending: "To review", accepted: "Accepted", held: "Held", rejected: "Rejected" }[status];
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${reviewTone[status]}`}>{label}</span>;
}

const gradeTone: Record<Grade, string> = {
  verified: "bg-eri-proof-tint text-eri-proof",
  verbal: "bg-eri-grey-4 text-eri-grey-11",
  held: "bg-eri-amber-tint text-eri-amber",
};

export function GradeBadge({ grade }: { grade: Grade }) {
  const label = { verified: "Verified", verbal: "Verbal", held: "Held" }[grade];
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${gradeTone[grade]}`}>{label}</span>;
}

export function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="rounded-[18px] border border-dashed border-eri-grey-7 px-6 py-12 text-center">
      <p className="font-display text-[22px] font-semibold">{title}</p>
      <p className="mx-auto mt-2 max-w-[48ch] text-[15px] text-eri-grey-11">{body}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function Meter({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-eri-grey-4" role="meter" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
      <div className="h-full rounded-full bg-eri-proof transition-[width] duration-500" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="font-semibold text-eri-ink underline decoration-eri-grey-8 underline-offset-4 hover:decoration-eri-ink">
      {children}
    </Link>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "error" | "ok"; children: ReactNode }) {
  const cls = {
    info: "border-eri-grey-6 bg-eri-grey-2 text-eri-grey-11",
    error: "border-eri-reject/30 bg-eri-reject-tint text-eri-reject",
    ok: "border-eri-proof/20 bg-eri-proof-tint text-eri-ink",
  }[tone];
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`rounded-[12px] border px-3 py-2 text-[14px] ${cls}`}>
      {children}
    </p>
  );
}

export const naira = (n: number) =>
  `₦${Math.round(n).toLocaleString("en-NG")}`;

export function Wordmark({ href = "/studio/home", label = "Studio" }: { href?: string; label?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 font-display text-[20px] font-semibold tracking-[-0.01em]">
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-eri-ink text-[14px] text-eri-paper">e</span>
      Eri <span className="font-sans text-[13px] font-semibold text-eri-grey-10">{label}</span>
    </Link>
  );
}
