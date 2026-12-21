// Generates the PWA / home-screen icons in public/icons/pwa/ from the SANGAM 27
// flame-and-hand logo in public/logos/sangam_icon_hd.png. Run: npm run icons:pwa
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "public/logos/sangam_icon_hd.png");
const outDir = path.join(root, "public/icons/pwa");

// Must match THEME_COLOR in components/brand.ts.
const BACKGROUND = { r: 0, g: 0, b: 0, alpha: 1 };

// The 2048×2048 source has a small watermark at about (1888–1983, 1888–1983).
// Everything from this point to the bottom-right edge is painted black; the
// logo itself ends at x≈1434, y≈1851.
const WATERMARK_CORNER = { left: 1750, top: 1750 };

// Source background is near-black with faint compression noise; pixels whose
// brightest channel is at or below this become pure black.
const NOISE_FLOOR = 4;
// Pixels brighter than this count as logo when finding its bounding box.
const LOGO_THRESHOLD = 8;

// Logo height as a fraction of the icon. Maskable icons must keep the artwork
// inside the central 80% circle; the logo's half-diagonal at 0.66 is ≈0.37.
const ICONS = [
  { file: "icon-192.png", size: 192, scale: 0.78 },
  { file: "icon-512.png", size: 512, scale: 0.78 },
  { file: "icon-maskable-192.png", size: 192, scale: 0.66 },
  { file: "icon-maskable-512.png", size: 512, scale: 0.66 },
  { file: "apple-touch-icon.png", size: 180, scale: 0.74 },
];

async function loadLogo() {
  const { data, info } = await sharp(source)
    .flatten({ background: BACKGROUND })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  let left = width;
  let top = height;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * channels;
      const inWatermark = x >= WATERMARK_CORNER.left && y >= WATERMARK_CORNER.top;
      const brightest = Math.max(data[i], data[i + 1], data[i + 2]);
      if (inWatermark || brightest <= NOISE_FLOOR) {
        data[i] = data[i + 1] = data[i + 2] = 0;
      } else if (brightest > LOGO_THRESHOLD) {
        left = Math.min(left, x);
        top = Math.min(top, y);
        right = Math.max(right, x);
        bottom = Math.max(bottom, y);
      }
    }
  }
  if (right < 0) throw new Error(`No logo found in ${source}`);

  return sharp(data, { raw: { width, height, channels } })
    .extract({ left, top, width: right - left + 1, height: bottom - top + 1 })
    .png()
    .toBuffer();
}

async function renderIcon(logo, { file, size, scale }) {
  const height = Math.round(size * scale);
  const mark = await sharp(logo)
    .resize({ height, kernel: sharp.kernel.lanczos3 })
    .png()
    .toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: BACKGROUND } })
    .composite([{ input: mark, gravity: "center" }])
    .png({ compressionLevel: 9 })
    .toFile(path.join(outDir, file));
  console.log(`wrote public/icons/pwa/${file}`);
}

await mkdir(outDir, { recursive: true });
const logo = await loadLogo();
for (const icon of ICONS) await renderIcon(logo, icon);
