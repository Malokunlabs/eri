"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// Exact routes (and their children) that are product surfaces (the study room) render without the
// marketing banner and footer.
const APP_ROUTES = ["/study", "/studio", "/f", "/check", "/r"];

export function MarketingChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isApp = APP_ROUTES.some(
    (route) => pathname === route || pathname?.startsWith(`${route}/`),
  );

  if (isApp) {
    return null;
  }

  return <>{children}</>;
}
