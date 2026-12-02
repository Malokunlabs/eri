import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const alt = "Contact Eri";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return ogCard({
    kicker: "Contact",
    title: "Tell us what you need to know.",
    subtitle: "Lagos, Nigeria · info@useeri.com",
  });
}
