import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { NotConfigured } from "@/features/studio/shell";
import { studioConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Eri Field",
  robots: { index: false, follow: false },
  manifest: "/field.webmanifest",
  appleWebApp: { capable: true, title: "Eri Field", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#fbfaf7", width: "device-width", initialScale: 1 };

export default function FieldLayout({ children }: { children: ReactNode }) {
  if (!studioConfigured) return <NotConfigured />;
  return children;
}
