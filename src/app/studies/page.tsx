import type { Metadata } from "next";

import { FrontDoor } from "@/features/research-agent/front-door";

export const metadata: Metadata = {
  title: "Run a study: market research in Nigeria, done by real people",
  description:
    "Describe what you need to know. Eri plans the study, sends vetted local researchers, pays them, checks every answer and shows you the proof.",
  alternates: {
    canonical: "/studies",
  },
};

export default function StudiesPage() {
  return <FrontDoor />;
}
