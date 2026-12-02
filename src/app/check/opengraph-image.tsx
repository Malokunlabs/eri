import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const alt = "Check an Eri field researcher";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return ogCard({
    kicker: "Badge check",
    title: "Is your interviewer a real Eri researcher?",
    subtitle: "Type the badge code to check.",
  });
}
