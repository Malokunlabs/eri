import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const alt = "Eri video diaries";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return ogCard({
    kicker: "Video diaries",
    title: "Nigeria's markets, on camera.",
    subtitle: "Short films from Eri's field researchers.",
  });
}
