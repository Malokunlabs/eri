import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const alt = "About Eri";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return ogCard({
    kicker: "About Eri",
    title: "Èrí means witness. We bring back proof.",
    subtitle: "Field intelligence infrastructure from Lagos, built by Malokun Labs.",
    photo: true,
  });
}
