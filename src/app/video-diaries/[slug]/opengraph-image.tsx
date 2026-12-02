import { getStudioVideoDiaryBySlug } from "@/lib/content-api";
import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const alt = "Video diary from Eri";
export const size = ogSize;
export const contentType = ogContentType;

// The share card carries the item's own title; if the CMS is unreachable it
// falls back to the section card instead of failing the share.
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let title = "Ground truth from Nigeria's markets.";
  try {
    const item = await getStudioVideoDiaryBySlug(slug, "eri");
    if (item?.title) title = item.title;
  } catch {
    // keep the fallback title
  }
  return ogCard({ kicker: "Video diary", title });
}
