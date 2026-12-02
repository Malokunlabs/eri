import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const alt = "Run a study with Eri";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return ogCard({
    kicker: "Run a study",
    title: "Market research in Nigeria, done by real people.",
    subtitle: "Tell Eri what you need to know. We plan it, staff it, check it and show you the proof.",
    photo: true,
  });
}
