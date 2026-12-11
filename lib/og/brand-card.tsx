import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/** The site's palette (app/globals.css): ink is the ground, brand blue only an accent. */
export const ink = "#0b1116";
const inkSoft = "#1b262f";
const brandBlue = "#38b6ff";

export const brandCardSize = { width: 1200, height: 630 };

/** The card's ground when there is no picture under it: ink, lifting toward ink-soft in the far corner. */
export const plainBackground = `linear-gradient(135deg, ${ink} 0%, ${ink} 45%, ${inkSoft} 100%)`;

/**
 * Read once per server instance. Satori takes only static TTF/OTF/WOFF, so the
 * brand font is kept here as a plain TTF rather than the variable WOFF2
 * next/font serves to pages.
 */
const assets = Promise.all([
  readFile(join(process.cwd(), "lib/og/fonts/Sora-SemiBold.ttf")),
  readFile(join(process.cwd(), "public/branding/opero-kodasoft-logo-white.svg")),
]).then(([sora, logo]) => ({ sora, logo: `data:image/svg+xml;base64,${logo.toString("base64")}` }));

/** Long titles step down so three or four lines still fit above the fold of a feed card. */
function titleSize(title: string) {
  if (title.length <= 40) return 64;
  if (title.length <= 65) return 56;
  if (title.length <= 95) return 50;
  return 44;
}

/** A long label (the site card's search title) tightens so it stays on one line across the 920px column. */
function labelStyle(label: string) {
  return label.length <= 40 ? { fontSize: 22, letterSpacing: 4 } : { fontSize: 19, letterSpacing: 2.5 };
}

/**
 * The branded link preview every card shares: the Opero logo signed
 * "by kodasoft_" at the top, a small blue label and the title in Sora at the
 * bottom. `background` is a CSS background-image; without one the card sits on
 * plain ink. Satori writes a PNG.
 */
export async function renderBrandCard({
  title,
  label,
  background = plainBackground,
}: {
  title: string;
  label: string | null;
  background?: string;
}): Promise<ImageResponse> {
  const { sora, logo } = await assets;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: ink,
          backgroundImage: background,
          backgroundSize: "100% 100%",
          fontFamily: "Sora",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            // Feeds crop the 1.91:1 card: LinkedIn's desktop feed shows about 1.6:1 and trims ~90px
            // off each side, X shows 2:1 and trims ~15px off top and bottom. 140px at the sides keeps
            // the logo and text whole down to about 1.5:1.
            padding: "60px 140px 64px",
          }}
        >
          {/* The "opero / by kodasoft_" lockup; its viewBox is 186.3 x 60.17. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- Satori draws this into a bitmap; next/image has no meaning here. */}
          <img alt="" src={logo} width={285} height={92} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            {label ? (
              <div
                style={{
                  display: "flex",
                  ...labelStyle(label),
                  textTransform: "uppercase",
                  color: brandBlue,
                  marginBottom: 22,
                }}
              >
                {label}
              </div>
            ) : null}
            <div
              style={{
                display: "block",
                lineClamp: 4,
                maxWidth: 920,
                fontSize: titleSize(title),
                lineHeight: 1.16,
                letterSpacing: -0.5,
                color: "#ffffff",
              }}
            >
              {title}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...brandCardSize,
      fonts: [{ name: "Sora", data: sora, weight: 600, style: "normal" }],
    },
  );
}
