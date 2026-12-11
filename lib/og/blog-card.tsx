import sharp from "sharp";
import { brandCardSize, renderBrandCard } from "./brand-card";

/**
 * Satori reads only PNG, JPEG and GIF bitmaps, and blog covers are WebP, so the
 * cover is cropped to the card and re-encoded before it goes in.
 */
async function coverDataUri(cover: Buffer) {
  const jpeg = await sharp(cover)
    .resize(brandCardSize.width, brandCardSize.height, { fit: "cover" })
    .jpeg({ quality: 88 })
    .toBuffer();

  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

/** Two washes over the photo: a floor under the text and a lighter one from the left, so any cover stays legible. */
function coverBackground(cover: string) {
  return [
    "linear-gradient(0deg, rgba(11,17,22,0.92) 0%, rgba(11,17,22,0.66) 34%, rgba(11,17,22,0.12) 72%, rgba(11,17,22,0.4) 100%)",
    "linear-gradient(90deg, rgba(11,17,22,0.5) 0%, rgba(11,17,22,0) 65%)",
    `url(${cover})`,
  ].join(", ");
}

/**
 * The branded link preview for a blog article (lib/og/brand-card.tsx) with the
 * cover under a dark wash and the category as its label. Without a cover it sits
 * on the plain ink of the site-wide card (app/og-image.png).
 *
 * Returns a JPEG: Satori writes PNG, which for a photo is around a megabyte,
 * while a JPEG of the same card is a tenth of that and loads faster in feeds.
 */
export async function renderBlogCard({
  title,
  label,
  cover,
}: {
  title: string;
  label: string | null;
  cover: Buffer | null;
}): Promise<Buffer> {
  const background = cover ? coverBackground(await coverDataUri(cover)) : undefined;
  const png = await renderBrandCard({ title, label, background });

  return sharp(Buffer.from(await png.arrayBuffer()))
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
}
