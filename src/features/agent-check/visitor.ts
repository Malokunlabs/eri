import { createHash } from "node:crypto";
import { headers } from "next/headers";

// A one-way key for the person checking, used only for rate limits in the
// database. The address itself is never stored.
export async function visitorKey() {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim();
  return createHash("sha256").update(`${ip}|${h.get("user-agent") ?? ""}`).digest("hex");
}
