import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const alt = "Eri case studies";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return ogCard({
    kicker: "Case studies",
    title: "How brands and researchers use Eri.",
    subtitle: "Real studies, real markets, every number with its proof.",
  });
}
