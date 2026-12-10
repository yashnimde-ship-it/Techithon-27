"use client";

import { useState } from "react";
import { fmtDuration, type WrappedData } from "@/lib/wrapped/types";

const W = 1080;
const H = 1920;

/** Reads a CSS colour token so the PNG uses exactly the Fest Pop palette. */
const tok = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Draws the 1080×1920 story card on a canvas (no server, no external images). */
async function renderCard(d: WrappedData): Promise<Blob> {
  const family = tok("--font-archivo") || "sans-serif";
  const mono = tok("--font-jetbrains") || "monospace";
  await document.fonts.ready;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const [grape, sun, paper, ink, pink] = ["--grape", "--sun", "--paper", "--ink", "--pink"].map(tok);

  g.fillStyle = grape;
  g.fillRect(0, 0, W, H);
  // contour rings
  g.strokeStyle = sun;
  g.lineWidth = 5;
  for (let i = 0; i < 9; i++) {
    g.globalAlpha = 1 - i * 0.08;
    g.beginPath();
    for (let s = 0; s <= 90; s++) {
      const th = (s / 90) * Math.PI * 2;
      const r = 120 + i * 95 + (10 + i * 4) * Math.sin(3 * th + i) + (6 + i * 2) * Math.sin(5 * th - i * 2);
      const x = W / 2 + r * Math.cos(th);
      const y = 640 + r * Math.sin(th);
      if (s) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.closePath();
    g.stroke();
  }
  g.globalAlpha = 1;

  const text = (t: string, x: number, y: number, size: number, opts: { colour?: string; weight?: number; font?: string; align?: CanvasTextAlign; stretch?: boolean } = {}) => {
    g.fillStyle = opts.colour ?? paper;
    g.textAlign = opts.align ?? "left";
    g.font = `${opts.weight ?? 800} ${size}px ${opts.font ?? family}`;
    g.fontStretch = opts.stretch ? "condensed" : "normal";
    g.fillText(t, x, y);
  };

  text("TECHITHON'27 · WRAPPED", 80, 140, 38, { font: mono, weight: 700, colour: sun });
  text(d.firstName.toUpperCase(), W / 2, 600, 170, { weight: 900, align: "center", colour: sun, stretch: true });
  text(d.status.title.toUpperCase(), W / 2, 740, 92, { weight: 900, align: "center", stretch: true });

  // stat card
  const y0 = 1060;
  g.fillStyle = paper;
  g.beginPath();
  g.roundRect(70, y0, W - 140, 640, 56);
  g.fill();
  const row = (label: string, value: string, y: number) => {
    text(label, 130, y, 34, { font: mono, weight: 700, colour: ink });
    text(value, W - 130, y, 56, { weight: 900, align: "right", colour: ink, stretch: true });
  };
  row("TIME AT THE FEST", `~${fmtDuration(d.minutes)}`, y0 + 120);
  row("EVENTS", d.events.map((e) => e.name).slice(0, 2).join(" + ") + (d.events.length > 2 ? ` +${d.events.length - 2}` : ""), y0 + 250);
  row(d.soundtrack ? "TOP ARTIST" : "MY DISC", d.soundtrack ? d.soundtrack.artists[0].name : d.song ? d.song.title : "—", y0 + 380);
  row("FEST TWIN", d.twin ? d.twin.firstName : "—", y0 + 510);

  text(d.demo ? "SAMPLE · techithon27" : "Atharva University, Mumbai", W / 2, 1820, 34, { font: mono, weight: 700, align: "center", colour: d.demo ? pink : sun });
  return new Promise((res) => c.toBlob((b) => res(b!), "image/png"));
}

/** Preview of the share card + Download / Share / Replay. */
export function ShareCard({ d, onReplay }: { d: WrappedData; onReplay: () => void }) {
  const [msg, setMsg] = useState("");
  const file = async () => new File([await renderCard(d)], `techithon27-wrapped-${d.firstName.toLowerCase()}.png`, { type: "image/png" });

  const download = async () => {
    const f = await file();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(f);
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    setMsg("Saved. Post it to your story!");
  };
  const share = async () => {
    const f = await file();
    if (navigator.canShare?.({ files: [f] })) {
      await navigator.share({ files: [f], title: "My TECHITHON'27 Wrapped" }).catch(() => {});
    } else {
      await download();
    }
  };

  return (
    <div data-interactive className="text-center">
      {/* on-screen preview mirrors the PNG layout */}
      <div className="relative aspect-[9/16] overflow-hidden rounded-[1.25rem] bg-grape p-3 text-left text-paper">
        <div className="absolute inset-x-0 top-[12%] mx-auto aspect-square w-[85%] rounded-full border-2 border-sun opacity-70" />
        <div className="absolute inset-x-0 top-[20%] mx-auto aspect-square w-[58%] rounded-full border-2 border-sun opacity-80" />
        <p className="mono-sm relative text-sun">TECHITHON&apos;27 · WRAPPED</p>
        <p className="font-display relative mt-[38%] text-center text-4xl text-sun">{d.firstName}</p>
        <p className="font-display relative text-center text-xl">{d.status.title}</p>
        <div className="absolute inset-x-3 bottom-6 space-y-1 rounded-[0.8rem] bg-paper p-2.5 text-[0.65rem] text-ink">
          <p className="flex justify-between font-mono"><span>TIME</span><b>~{fmtDuration(d.minutes)}</b></p>
          <p className="flex justify-between font-mono"><span>EVENTS</span><b>{d.events.length}</b></p>
          <p className="flex justify-between font-mono"><span>{d.soundtrack ? "TOP ARTIST" : "MY DISC"}</span><b className="truncate pl-2">{d.soundtrack?.artists[0].name ?? d.song?.title ?? "—"}</b></p>
          <p className="flex justify-between font-mono"><span>TWIN</span><b>{d.twin?.firstName ?? "—"}</b></p>
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-2">
        <button type="button" onClick={share} className="pill bg-sun text-ink">
          Share to story
        </button>
        <button type="button" onClick={download} className="pill border-2 border-paper bg-transparent text-paper">
          Download PNG
        </button>
        <button type="button" onClick={onReplay} className="pill bg-transparent text-paper underline underline-offset-4">
          Replay
        </button>
      </div>
      {msg && (
        <p role="status" className="mt-2 text-sm">
          {msg}
        </p>
      )}
    </div>
  );
}
