import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const alt = "Eri Studio";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return ogCard({
    kicker: "Eri Studio",
    title: "Run your own field study. Keep the proof.",
    subtitle: "Templates, your own field team and an offline field app. Free to start.",
  });
}
