import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const alt = "Eri Windows";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return ogCard({
    kicker: "Windows",
    title: "Short reads from the ground.",
    subtitle: "What Eri's field researchers are seeing across Nigeria.",
  });
}
