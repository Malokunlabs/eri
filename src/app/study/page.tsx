import type { Metadata } from "next";

import { StudyRoom } from "@/features/research-agent/study-room";

export const metadata: Metadata = {
  title: "Study room",
  description: "A study in progress: conversation with Eri beside the live study file.",
  robots: { index: false, follow: false },
};

export default async function StudyPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { q } = await searchParams;
  const question = typeof q === "string" ? q.slice(0, 500) : undefined;

  return <StudyRoom question={question} />;
}
