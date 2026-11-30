// Shared types for Study Studio. The questionnaire is stored as JSON on the
// study row and snapshotted per version, so these shapes are the contract
// between the builder, the field app and the database checks.

export type QuestionType =
  | "single"
  | "multi"
  | "number"
  | "price"
  | "text"
  | "scale"
  | "photo"
  | "audio";

export type Question = {
  id: string;
  type: QuestionType;
  label: string;
  help?: string;
  required?: boolean;
  options?: string[];
  min?: number;
  max?: number;
  // Scale end labels, for example "Very hard" and "Very easy".
  low?: string;
  high?: string;
  // Show this question only when another question has this answer.
  showIf?: { question: string; equals: string };
};

export type Instrument = {
  questions: Question[];
};

export type StudyStatus = "draft" | "live" | "closed";
export type InterviewStatus = "pending" | "accepted" | "held" | "rejected";
export type Grade = "verified" | "verbal" | "held";

export type Study = {
  id: string;
  workspace_id: string;
  title: string;
  question: string;
  template_key: string | null;
  status: StudyStatus;
  instrument: Instrument;
  version: number;
  consent_text: string;
  min_minutes: number;
  created_at: string;
  launched_at: string | null;
  closed_at: string | null;
};

export type Place = {
  id: string;
  study_id: string;
  state: string;
  area: string;
  market: string;
  quota: number;
  lat: number | null;
  lng: number | null;
  radius_m: number;
};

export type Agent = {
  id: string;
  workspace_id: string;
  name: string;
  phone: string | null;
  email: string | null;
  badge_code: string;
  invite_token: string;
  user_id: string | null;
  source: "own" | "eri";
  pay_rate: number;
  status: "invited" | "active" | "removed";
};

export type Assignment = { agent_id: string; place_id: string; study_id: string };

export type Interview = {
  id: string;
  study_id: string;
  place_id: string;
  agent_id: string;
  version: number;
  answers: Record<string, unknown>;
  respondent_phone: string | null;
  consent: boolean;
  consent_at: string;
  lat: number | null;
  lng: number | null;
  accuracy_m: number | null;
  started_at: string;
  ended_at: string;
  status: InterviewStatus;
  flag_count: number;
  review_note: string | null;
  synced_at: string;
};

export type Evidence = {
  id: string;
  interview_id: string;
  study_id: string;
  question_id: string;
  kind: "photo" | "audio";
  path: string;
  sha256: string | null;
  taken_at: string | null;
};

export type Flag = {
  id: number;
  interview_id: string;
  study_id: string;
  kind: string;
  detail: string;
};

export type Template = {
  key: string;
  name: string;
  forWho: string;
  summary: string;
  defaultTitle: string;
  defaultQuestion: string;
  // A worked example in a different city per template, so the product never
  // leans on one case study.
  example: { ask: string; where: string };
  minMinutes: number;
  consent: string;
  fieldGuide: string[];
  questions: Question[];
};
