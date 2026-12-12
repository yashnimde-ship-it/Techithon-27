"use client";

import { domToCanvas } from "modern-screenshot";
import { STAGE_BG, paintAura, type AuraFocus } from "./Aura";

/** Bounds of the non-transparent pixels, so empty phone-screen space can be trimmed away */
function contentBox(c: HTMLCanvasElement) {
  const { data, width, height } = c.getContext("2d")!.getImageData(0, 0, c.width, c.height);
  let x0 = width, y0 = height, x1 = -1, y1 = -1;
  for (let y = 0; y < height; y += 2)
    for (let x = 0; x < width; x += 2)
      if (data[(y * width + x) * 4 + 3] > 12) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  return x1 < 0 ? { x: 0, y: 0, w: width, h: height } : { x: x0, y: y0, w: x1 - x0 + 2, h: y1 - y0 + 2 };
}

/** Instagram / WhatsApp story size */
const W = 1080;
const H = 1920;
/** A transparent 1 px image: used when a picture (e.g. a cover on another site) can't be copied */
const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const tok = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => res(null);
    im.src = src;
  });
}

/**
 * D-047: turns the slide the viewer is looking at into a 1080×1920 story image.
 * The slide's own aura is painted behind it at full size, the slide (text, charms, photos) is
 * snapshotted on top, then the university chip and a small fest footer are added.
 */
export async function slideToFile(node: HTMLElement, o: { aura?: string[]; focus?: AuraFocus; name: string; demo?: boolean }): Promise<File> {
  await document.fonts.ready;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = STAGE_BG;
  g.fillRect(0, 0, W, H);
  if (o.aura) {
    const art = paintAura(W, H, o.aura, o.focus ?? "edges");
    if (art) g.drawImage(art, 0, 0);
  }

  // the slide itself: snapshot at 2x, trim the empty space, then enlarge to fill the story frame
  const top = 200;
  const bottom = 230;
  const side = 90;
  const shot = await domToCanvas(node, {
    scale: 2,
    backgroundColor: null,
    timeout: 8000,
    // skip buttons inside a slide; they mean nothing in a picture
    filter: (el) => !(el instanceof HTMLButtonElement),
    fetch: { placeholderImage: BLANK, requestInit: { mode: "cors", cache: "force-cache" } },
  });
  const b = contentBox(shot);
  const fit = Math.min((W - 2 * side) / b.w, (H - top - bottom) / b.h, 2.2);
  const dw = b.w * fit;
  const dh = b.h * fit;
  g.imageSmoothingQuality = "high";
  g.drawImage(shot, b.x, b.y, b.w, b.h, (W - dw) / 2, top + (H - top - bottom - dh) / 2, dw, dh);

  const paper = tok("--paper") || "#fffbf2";
  const family = tok("--font-archivo") || "sans-serif";
  const mono = tok("--font-jetbrains") || "monospace";

  // university logo on a paper chip, as in the story
  const logo = await loadImage("/atharva/atharva-university-logo.png");
  if (logo) {
    const lh = 64;
    const lw = (logo.naturalWidth / logo.naturalHeight) * lh;
    g.fillStyle = paper;
    g.beginPath();
    g.roundRect(60, 56, lw + 44, lh + 28, (lh + 28) / 2);
    g.fill();
    g.drawImage(logo, 82, 70, lw, lh);
  }

  // footer on a dark pill so it reads over any aura colour
  g.fillStyle = STAGE_BG;
  g.beginPath();
  g.roundRect(W / 2 - 330, H - 160, 660, 136, 68);
  g.fill();
  g.fillStyle = paper;
  g.textAlign = "center";
  g.font = `900 40px ${family}`;
  g.fillText("TECHITHON'27 Wrapped", W / 2, H - 92);
  g.globalAlpha = 0.7;
  g.font = `700 26px ${mono}`;
  g.fillText(o.demo ? "SAMPLE · ATHARVA UNIVERSITY, MUMBAI" : "ATHARVA UNIVERSITY · MUMBAI", W / 2, H - 50);
  g.globalAlpha = 1;

  const blob = await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("no image"))), "image/png"));
  return new File([blob], `${o.name}.png`, { type: "image/png" });
}
