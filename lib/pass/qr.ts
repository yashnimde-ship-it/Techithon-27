import "server-only";
import QRCode from "qrcode";
import { PNG } from "pngjs";
import { QR_CREST_PNG_BASE64 } from "./qr-crest";

/** The QR holds a link to the pass page; the door scanner reads the token from it. */
export const passUrl = (origin: string, token: string) => `${origin.replace(/\/$/, "")}/pass/${token}`;

/**
 * D-044: pass QRs carry the Atharva University crest in the centre. That covers part of the code, so
 * they use error-correction level H (rebuilds ~30% of the code); the crest tile is 26% of the width.
 * Tested with jsQR (the scanner's decoder) down to 130 px with blur; it still read with a 34% tile.
 * Codes without the crest (Stamps) keep level M, which makes a less dense code.
 */
const CREST = 0.26;
const PAD = 0.08;
const DARK = "#17131c";
const opts = (crest: boolean) => ({ errorCorrectionLevel: crest ? ("H" as const) : ("M" as const), margin: 1, color: { dark: DARK, light: "#ffffff" } });

type Opt = { crest?: boolean };

/** Emailed pass QR (PNG, 480 px). The crest is drawn on a white tile in the middle. */
export async function qrPng(text: string, { crest = true }: Opt = {}): Promise<Buffer> {
  const buf = await QRCode.toBuffer(text, { ...opts(crest), type: "png", width: 480 });
  if (!crest) return buf;
  const qr = PNG.sync.read(buf);
  const logo = PNG.sync.read(Buffer.from(QR_CREST_PNG_BASE64, "base64"));
  const box = Math.round(qr.width * CREST);
  const x0 = Math.round((qr.width - box) / 2);
  const y0 = Math.round((qr.height - box) / 2);
  // white tile
  for (let y = y0; y < y0 + box; y++)
    for (let x = x0; x < x0 + box; x++) {
      const i = (y * qr.width + x) * 4;
      qr.data[i] = qr.data[i + 1] = qr.data[i + 2] = qr.data[i + 3] = 255;
    }
  // crest, centred in the tile, alpha-blended onto white
  const lx = x0 + Math.round((box - logo.width) / 2);
  const ly = y0 + Math.round((box - logo.height) / 2);
  for (let y = 0; y < logo.height; y++)
    for (let x = 0; x < logo.width; x++) {
      const s = (y * logo.width + x) * 4;
      const a = logo.data[s + 3] / 255;
      const d = ((ly + y) * qr.width + (lx + x)) * 4;
      for (let c = 0; c < 3; c++) qr.data[d + c] = Math.round(logo.data[s + c] * a + 255 * (1 - a));
    }
  return PNG.sync.write(qr);
}

/** Pass page / home demo QR (inline SVG). The crest is /atharva/qr-crest.png on a white tile. */
export async function qrSvg(text: string, { crest = true }: Opt = {}): Promise<string> {
  const svg = await QRCode.toString(text, { ...opts(crest), type: "svg" });
  if (!crest) return svg;
  const n = Number(/viewBox="0 0 (\d+) \d+"/.exec(svg)?.[1]);
  if (!n) return svg;
  const box = n * CREST;
  const at = (n - box) / 2;
  const pad = box * PAD;
  const tile = `<rect x="${at}" y="${at}" width="${box}" height="${box}" fill="#ffffff"/>`;
  const img = `<image href="/atharva/qr-crest.png" x="${at + pad}" y="${at + pad}" width="${box - 2 * pad}" height="${box - 2 * pad}" preserveAspectRatio="xMidYMid meet"/>`;
  return svg.replace("</svg>", `${tile}${img}</svg>`);
}
