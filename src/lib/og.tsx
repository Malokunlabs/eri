import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

// Branded share cards for every page on useeri.com. One look everywhere:
// the eri wordmark, a coral kicker, a serif headline, and optionally a
// Monochrome Lagos photograph on the right.

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const INK = "#211F1C";
const CREAM = "#E9E3D6";
const CORAL = "#E26136";
const MUTED = "#A39D93";

// Literal paths so the build traces only these files.
const load = {
  serif: () => readFile(join(process.cwd(), "src", "assets", "og", "source-serif-4-latin-600-normal.woff")),
  sans: () => readFile(join(process.cwd(), "src", "assets", "og", "inter-latin-400-normal.woff")),
  sansBold: () => readFile(join(process.cwd(), "src", "assets", "og", "inter-latin-600-normal.woff")),
  logo: () => readFile(join(process.cwd(), "public", "logo", "footer", "eri-logo.svg")),
  photo: () => readFile(join(process.cwd(), "public", "images", "research-agent", "monochrome-lagos-fabric-market.jpg")),
};

const dataUri = (buf: Buffer, mime: string) => `data:${mime};base64,${buf.toString("base64")}`;

export async function ogCard({
  kicker,
  title,
  subtitle,
  photo = false,
}: {
  kicker: string;
  title: string;
  subtitle?: string;
  photo?: boolean;
}) {
  const [serif, sans, sansBold, logoBuf, photoBuf] = await Promise.all([
    load.serif(),
    load.sans(),
    load.sansBold(),
    load.logo(),
    photo ? load.photo() : Promise.resolve(null),
  ]);
  const logo = dataUri(logoBuf, "image/svg+xml");
  const image = photoBuf ? dataUri(photoBuf, "image/jpeg") : null;

  const clipped = title.length > 90 ? `${title.slice(0, 87).trimEnd()}…` : title;
  const titleSize = clipped.length > 60 ? 54 : clipped.length > 36 ? 64 : 76;

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: INK, color: CREAM }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 64px 56px", width: image ? 720 : "100%" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- rendered by ImageResponse, not the browser */}
          <img src={logo} width={150} height={80} alt="" style={{ objectFit: "contain", objectPosition: "left" }} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", fontFamily: "Inter", fontWeight: 600, fontSize: 24, color: CORAL, letterSpacing: 1, textTransform: "uppercase" }}>
              <div style={{ width: 12, height: 12, borderRadius: 12, background: CORAL, marginRight: 14 }} />
              {kicker}
            </div>
            <div style={{ fontFamily: "Source Serif", fontWeight: 600, fontSize: titleSize, lineHeight: 1.06, letterSpacing: -1.5, marginTop: 22, maxWidth: image ? 600 : 900 }}>{clipped}</div>
            {subtitle && <div style={{ fontFamily: "Inter", fontSize: 26, lineHeight: 1.4, color: MUTED, marginTop: 22 }}>{subtitle}</div>}
          </div>
          <div style={{ display: "flex", fontFamily: "Inter", fontWeight: 600, fontSize: 24, color: CREAM }}>useeri.com</div>
        </div>
        {image && (
          // eslint-disable-next-line @next/next/no-img-element -- rendered by ImageResponse, not the browser
          <img src={image} width={480} height={630} alt="" style={{ objectFit: "cover", objectPosition: "50% 60%" }} />
        )}
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Source Serif", data: serif, weight: 600, style: "normal" },
        { name: "Inter", data: sans, weight: 400, style: "normal" },
        { name: "Inter", data: sansBold, weight: 600, style: "normal" },
      ],
    },
  );
}
