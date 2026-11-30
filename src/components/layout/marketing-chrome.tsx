"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// Exact routes (and their children) that are product surfaces (the study room) render without the
// marketing banner and footer.
// The Studio landing page at /studio keeps the chrome; the app under it does not.
const APP_ROUTES = ["/study", "/f", "/check", "/r"];

export function MarketingChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isApp =
    pathname?.startsWith("/studio/") ||
    APP_ROUTES.some((route) => pathname === route || pathname?.startsWith(`${route}/`));

  if (isApp) {
    return null;
  }

  return <>{children}</>;
}
