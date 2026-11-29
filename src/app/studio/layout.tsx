import type { Metadata } from "next";
import type { ReactNode } from "react";

import { NotConfigured } from "@/features/studio/shell";
import { studioConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: { default: "Eri Studio", template: "%s | Eri Studio" },
  description: "Run your own field research in Nigeria: templates, your own field team, offline data collection and graded evidence.",
  robots: { index: false, follow: false },
};

export default function StudioLayout({ children }: { children: ReactNode }) {
  if (!studioConfigured) return <NotConfigured />;
  return children;
}
