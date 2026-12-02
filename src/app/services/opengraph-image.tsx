import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const alt = "Eri services";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return ogCard({
    kicker: "Services",
    title: "Field research across all six zones.",
    subtitle: "Surveys, price checks, mystery shopping, interviews and video.",
  });
}
