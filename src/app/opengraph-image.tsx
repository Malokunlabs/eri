import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const alt = "Eri, ground-level field intelligence across Nigeria";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return ogCard({
    kicker: "Field intelligence",
    title: "Ground truth from Nigeria's markets, with the proof attached.",
    subtitle: "Field research, merchant data and evidence from all six zones.",
    photo: true,
  });
}
