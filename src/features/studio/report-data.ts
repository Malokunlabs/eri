import type { Grade, InterviewStatus, Place, Question } from "@/features/studio/types";

// Turns accepted and held interviews into per-question findings. Each answer
// carries a grade: Verified when the interview is accepted and has a photo or
// recording, Verbal when accepted on the respondent's word alone, Held while
// it waits for a back-check. Rejected interviews never reach a report.

export type ReportInterview = {
  id: string;
  place_id: string;
  status: InterviewStatus;
  answers: Record<string, unknown>;
  evidence: { question_id: string; kind: string }[];
};

export type Finding =
  | { kind: "choice"; q: Question; n: number; rows: { label: string; count: number; pct: number }[]; grades: Record<Grade, number> }
  | { kind: "numeric"; q: Question; n: number; median: number; min: number; max: number; mean: number; byPlace: { place: string; median: number; n: number }[]; grades: Record<Grade, number> }
  | { kind: "scale"; q: Question; n: number; mean: number; dist: number[]; grades: Record<Grade, number> }
  | { kind: "text"; q: Question; n: number; quotes: string[]; grades: Record<Grade, number> }
  | { kind: "media"; q: Question; n: number; grades: Record<Grade, number> };

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

export function gradeOf(i: ReportInterview): Grade {
  if (i.status === "held") return "held";
  return i.evidence.length > 0 ? "verified" : "verbal";
}

export function placeName(p: Pick<Place, "market" | "area" | "state">) {
  return p.market || p.area || p.state;
}

export function buildFindings(questions: Question[], places: Pick<Place, "id" | "market" | "area" | "state">[], interviews: ReportInterview[]): Finding[] {
  const usable = interviews.filter((i) => i.status === "accepted" || i.status === "held");
  const placeById = new Map(places.map((p) => [p.id, placeName(p)]));
  return questions.map((q): Finding => {
    const rows = usable.filter((i) => i.answers[q.id] !== undefined && i.answers[q.id] !== null && i.answers[q.id] !== "");
    const grades: Record<Grade, number> = { verified: 0, verbal: 0, held: 0 };
    rows.forEach((i) => (grades[gradeOf(i)] += 1));
    const n = rows.length;

    if (q.type === "single" || q.type === "multi") {
      const counts = new Map<string, number>((q.options ?? []).map((o) => [o, 0]));
      rows.forEach((i) => {
        const v = i.answers[q.id];
        (Array.isArray(v) ? v : [v]).forEach((x) => counts.set(String(x), (counts.get(String(x)) ?? 0) + 1));
      });
      return {
        kind: "choice", q, n, grades,
        rows: Array.from(counts, ([label, count]) => ({ label, count, pct: n ? Math.round((count / n) * 100) : 0 })).sort((a, b) => b.count - a.count),
      };
    }
    if (q.type === "number" || q.type === "price") {
      const vals = rows.map((i) => Number(i.answers[q.id])).filter((x) => Number.isFinite(x));
      const groups = new Map<string, number[]>();
      rows.forEach((i) => {
        const v = Number(i.answers[q.id]);
        if (!Number.isFinite(v)) return;
        const k = placeById.get(i.place_id) ?? "Other";
        groups.set(k, [...(groups.get(k) ?? []), v]);
      });
      return {
        kind: "numeric", q, n: vals.length, grades,
        median: vals.length ? median(vals) : 0,
        min: vals.length ? Math.min(...vals) : 0,
        max: vals.length ? Math.max(...vals) : 0,
        mean: vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0,
        byPlace: Array.from(groups, ([place, xs]) => ({ place, median: median(xs), n: xs.length })),
      };
    }
    if (q.type === "scale") {
      const vals = rows.map((i) => Number(i.answers[q.id])).filter((x) => x >= 1 && x <= 5);
      const dist = [1, 2, 3, 4, 5].map((k) => vals.filter((v) => v === k).length);
      return { kind: "scale", q, n: vals.length, grades, dist, mean: vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0 };
    }
    if (q.type === "text") {
      return { kind: "text", q, n, grades, quotes: rows.map((i) => String(i.answers[q.id])).filter((s) => s.trim().length > 2).slice(0, 12) };
    }
    return { kind: "media", q, n, grades };
  });
}

export function toCsv(questions: Question[], places: Pick<Place, "id" | "market" | "area" | "state">[], interviews: (ReportInterview & { ended_at?: string; agent?: string; flag_count?: number })[]) {
  const placeById = new Map(places.map((p) => [p.id, p]));
  const head = ["interview_id", "status", "grade", "state", "place", "agent", "ended_at", "flags", ...questions.map((q) => q.id)];
  const esc = (v: unknown) => {
    const s = v === undefined || v === null ? "" : Array.isArray(v) ? v.join("; ") : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = interviews.map((i) => {
    const p = placeById.get(i.place_id);
    return [i.id, i.status, i.status === "rejected" || i.status === "pending" ? "" : gradeOf(i), p?.state, p ? placeName(p) : "", i.agent ?? "", i.ended_at ?? "", i.flag_count ?? "",
      ...questions.map((q) => i.answers[q.id])].map(esc).join(",");
  });
  return [head.join(","), ...lines].join("\n");
}
