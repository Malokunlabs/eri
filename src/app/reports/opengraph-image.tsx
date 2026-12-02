import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const alt = "Eri reports";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return ogCard({
    kicker: "Reports",
    title: "Field reports from Nigeria's markets.",
    subtitle: "Evidence-backed findings from Eri's field network.",
  });
}
