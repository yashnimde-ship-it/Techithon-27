"use client";

import { domToCanvas } from "modern-screenshot";
import { STAGE_BG, auraPainter, paintAura, type AuraFocus } from "./Aura";

/** Instagram / WhatsApp story size */
const W = 1080;
const H = 1920;
/** Story video: 6 s at 30 fps of the slide's moving aura (D-048) */
const SECONDS = 6;
const FPS = 30;
/** The aura is a soft field: render it at half size and scale up (the live story does the same) */
const AURA_SCALE = 0.5;
/** Aura clock at the first frame: mid-motion, not a symmetric start */
const T0 = 9;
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

/**
 * Everything that stays still, on a transparent 1080×1920 layer: the slide (trimmed of empty space
 * and enlarged), the university chip and the fest footer. Drawn once, then laid over each frame.
 */
async function stillLayer(node: HTMLElement, demo?: boolean): Promise<HTMLCanvasElement> {
  await document.fonts.ready;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;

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
  g.fillText(demo ? "SAMPLE · ATHARVA UNIVERSITY, MUMBAI" : "ATHARVA UNIVERSITY · MUMBAI", W / 2, H - 50);
  g.globalAlpha = 1;
  return c;
}

/** Fallback still image (no video encoder): aura frozen at one moment + the still layer */
async function stillPng(layer: HTMLCanvasElement, aura: string[] | undefined, focus: AuraFocus | undefined, name: string): Promise<File> {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = STAGE_BG;
  g.fillRect(0, 0, W, H);
  if (aura) {
    const art = paintAura(W, H, aura, focus ?? "edges", T0);
    if (art) g.drawImage(art, 0, 0);
  }
  g.drawImage(layer, 0, 0);
  const blob = await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("no image"))), "image/png"));
  return new File([blob], `${name}.png`, { type: "image/png" });
}

/** 6-second MP4 (H.264) with the slide's aura moving behind the still layer; null if this browser can't encode it */
async function storyVideo(layer: HTMLCanvasElement, aura: string[] | undefined, focus: AuraFocus | undefined, name: string, onProgress: (p: number) => void): Promise<File | null> {
  if (typeof VideoEncoder === "undefined") return null;
  const mb = await import("mediabunny");
  if (!(await mb.canEncodeVideo("avc", { width: W, height: H }))) return null;

  const frame = document.createElement("canvas");
  frame.width = W;
  frame.height = H;
  const g = frame.getContext("2d")!;
  const painter = aura ? auraPainter(Math.round(W * AURA_SCALE), Math.round(H * AURA_SCALE), aura, focus ?? "edges") : null;

  const output = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: "in-memory" }), target: new mb.BufferTarget() });
  const source = new mb.CanvasSource(frame, { codec: "avc", quality: new mb.Quality("high") });
  output.addVideoTrack(source, { frameRate: FPS });
  try {
    await output.start();
    const total = SECONDS * FPS;
    for (let i = 0; i < total; i++) {
      g.fillStyle = STAGE_BG;
      g.fillRect(0, 0, W, H);
      if (painter) {
        painter.frame(T0 + i / FPS);
        g.imageSmoothingQuality = "high";
        g.drawImage(painter.canvas, 0, 0, W, H);
      }
      g.drawImage(layer, 0, 0);
      await source.add(i / FPS, 1 / FPS);
      if (i % 6 === 0) onProgress(i / total);
    }
    await output.finalize();
  } finally {
    painter?.dispose();
  }
  const buf = output.target.buffer;
  if (!buf) return null;
  onProgress(1);
  return new File([buf], `${name}.mp4`, { type: "video/mp4" });
}

/**
 * D-047 / D-048: turns the slide on screen into a story. A 6-second MP4 where the slide's aura keeps
 * moving behind it; a still PNG only where the browser can't encode video.
 */
export async function slideToStory(
  node: HTMLElement,
  o: { aura?: string[]; focus?: AuraFocus; name: string; demo?: boolean; onProgress?: (p: number) => void },
): Promise<File> {
  const layer = await stillLayer(node, o.demo);
  try {
    const video = await storyVideo(layer, o.aura, o.focus, o.name, o.onProgress ?? (() => {}));
    if (video) return video;
  } catch {
    // fall through to the still image
  }
  return stillPng(layer, o.aura, o.focus, o.name);
}
