"use client";

import { useState } from "react";
import { fmtDuration, type WrappedData } from "@/lib/wrapped/types";
import { Aura, AURAS, STAGE_BG, paintAura } from "./Aura";

const W = 1080;
const H = 1920;
const tok = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Left/right poster lists: top events (or stamp spots for guests) + fest highlights */
function lists(d: WrappedData) {
  const events = [...d.events].sort((a, b) => b.minutes - a.minutes).map((e) => e.name).slice(0, 5);
  const leftList = events.length ? { title: "Top events", items: events } : { title: "Spots stamped", items: d.stamps.map((s) => s.name).slice(0, 5) };
  const right = { title: "Highlights", items: [d.song ? `Disc: ${d.song.title}` : "", d.twin ? `Twin: ${d.twin.firstName}` : "", `Photos: ${d.photos.length}`].filter(Boolean) };
  return { left: leftList, right, stat: bigStat(d) };
}

/** The poster's big number: minutes for pass holders, stamps for guests, else Jukebox votes */
function bigStat(d: WrappedData): { label: string; value: string } {
  if (d.minutes > 0) return { label: "Minutes at the fest", value: d.minutes.toLocaleString("en-IN") };
  if (d.stamps.length) return { label: "Spots stamped", value: `${d.stamps.length}/${d.stampTotal}` };
  return { label: "Jukebox votes", value: String(d.votesCast) };
}

/** Summary poster (after Wrapped's final card): aura art block, two lists, two big stats. */
async function renderCard(d: WrappedData): Promise<Blob> {
  const family = tok("--font-archivo") || "sans-serif";
  const mono = tok("--font-jetbrains") || "monospace";
  await document.fonts.ready;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const [grape, sun, paper, pink, mint, lilac] = ["--grape", "--sun", "--paper", "--pink", "--mint", "--lilac"].map(tok);

  g.fillStyle = STAGE_BG;
  g.fillRect(0, 0, W, H);

  // art block: the same thermal shader as the story, rendered once at poster size
  const ax = 90, ay = 150, aw = W - 180, ah = 860;
  g.save();
  g.beginPath();
  g.roundRect(ax, ay, aw, ah, 48);
  g.clip();
  const art = paintAura(aw, ah, AURAS.grape, "full");
  if (art) g.drawImage(art, ax, ay);
  else {
    g.fillStyle = grape;
    g.fillRect(ax, ay, aw, ah);
  }
  g.filter = "none";
  g.restore();

  const text = (t: string, x: number, y: number, size: number, o: { colour?: string; weight?: number; font?: string; align?: CanvasTextAlign; max?: number } = {}) => {
    g.fillStyle = o.colour ?? paper;
    g.textAlign = o.align ?? "left";
    g.font = `${o.weight ?? 800} ${size}px ${o.font ?? family}`;
    let s = t;
    if (o.max) while (g.measureText(s).width > o.max && s.length > 3) s = s.slice(0, -2) + "…";
    g.fillText(s, x, y);
  };

  // name on the art block
  text(d.firstName.toUpperCase(), W / 2, ay + ah / 2 + 40, 150, { weight: 900, align: "center" });
  text(d.status.title.toUpperCase(), W / 2, ay + ah / 2 + 120, 54, { weight: 800, align: "center", colour: sun });
  // university logo, top-left of the art block, on a paper chip
  const logo = await new Promise<HTMLImageElement | null>((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => res(null);
    im.src = "/atharva/atharva-university-logo.png";
  });
  if (logo) {
    const lh = 64;
    const lw = (logo.naturalWidth / logo.naturalHeight) * lh;
    g.fillStyle = paper;
    g.beginPath();
    g.roundRect(ax + 32, ay + 32, lw + 40, lh + 24, (lh + 24) / 2);
    g.fill();
    g.drawImage(logo, ax + 52, ay + 44, lw, lh);
  } else text("ATHARVA UNIVERSITY", ax + 40, ay + 70, 32, { font: mono, weight: 700 });

  // two lists
  const { left, right, stat } = lists(d);
  const col = (title: string, items: string[], x: number) => {
    text(title, x, 1110, 34, { weight: 700, colour: lilac });
    items.forEach((it, k) => text(`${k + 1}  ${it}`, x, 1170 + k * 60, 40, { weight: 800, max: 400 }));
  };
  col(left.title, left.items, 110);
  col(right.title, right.items, 570);

  // stats
  text(stat.label, 110, 1560, 34, { weight: 700, colour: lilac });
  text(stat.value, 110, 1650, 96, { weight: 900, colour: mint });
  text("Fest status", 570, 1560, 34, { weight: 700, colour: lilac });
  // shrink (don't cut) long statuses to fit the column
  let size = 64;
  g.font = `900 ${size}px ${family}`;
  while (g.measureText(d.status.title).width > 410 && size > 36) g.font = `900 ${--size}px ${family}`;
  text(d.status.title, 570, 1640, size, { weight: 900, colour: sun });

  text("T'27", 110, 1800, 44, { weight: 900, colour: pink });
  text(d.demo ? "SAMPLE · TECHITHON27" : "ATHARVA UNIVERSITY · MUMBAI", W - 110, 1796, 30, { font: mono, weight: 700, align: "right" });
  return new Promise((res) => c.toBlob((b) => res(b!), "image/png"));
}

export function ShareCard({ d, onReplay }: { d: WrappedData; onReplay: () => void }) {
  const [msg, setMsg] = useState("");
  const { left, right, stat } = lists(d);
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
    if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], title: "My TECHITHON'27 Wrapped" }).catch(() => {});
    else await download();
  };

  return (
    <div data-interactive className="text-center">
      <div className="relative aspect-[9/16] overflow-hidden rounded-[1rem] bg-[#1e1e20] p-[6%] text-left ring-1 ring-paper/15">
        <div className="relative aspect-[1/1] overflow-hidden rounded-[0.7rem] bg-grape">
          <Aura palette={AURAS.grape} focus="full" />
          <span className="relative m-2 inline-flex h-5 items-center rounded-full bg-paper px-1.5">
            <img src="/atharva/atharva-university-logo.png" alt="Atharva University" className="h-3.5 w-auto" />
          </span>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="font-display text-3xl text-paper">{d.firstName}</p>
            <p className="text-[0.6rem] font-black uppercase text-sun">{d.status.title}</p>
          </div>
        </div>
        <div className="mt-[6%] grid grid-cols-2 gap-2 text-[0.55rem]">
          {[left, right].map((l) => (
            <div key={l.title}>
              <p className="font-bold text-lilac">{l.title}</p>
              {l.items.map((it, k) => (
                <p key={it} className="truncate font-bold text-paper">
                  {k + 1} {it}
                </p>
              ))}
            </div>
          ))}
        </div>
        <div className="absolute inset-x-[6%] bottom-[9%] grid grid-cols-2 gap-2 text-[0.55rem]">
          <div>
            <p className="font-bold text-lilac">{stat.label}</p>
            <p className="text-xl font-black text-mint">{stat.value}</p>
          </div>
          <div>
            <p className="font-bold text-lilac">Fest status</p>
            <p className="truncate text-sm font-black text-sun">{d.status.title}</p>
          </div>
        </div>
        <p className="absolute bottom-[3%] left-[6%] text-[0.6rem] font-black text-pink">T&apos;27</p>
      </div>
      <div className="mt-4 flex flex-col gap-2">
        <button type="button" onClick={share} className="rounded-full bg-paper px-5 py-2.5 text-sm font-bold text-ink">
          Share to story
        </button>
        <div className="flex gap-2">
          <button type="button" onClick={download} className="flex-1 rounded-full bg-paper/15 px-4 py-2 text-sm">
            Download
          </button>
          <button type="button" onClick={onReplay} className="flex-1 rounded-full bg-paper/15 px-4 py-2 text-sm">
            Replay
          </button>
        </div>
      </div>
      {msg && (
        <p role="status" className="mt-2 text-sm">
          {msg}
        </p>
      )}
      <p className="mt-2 text-[0.65rem] opacity-50">
        {d.source === "pass" ? `~${fmtDuration(d.minutes)} · ${d.events.length} events` : `${d.stamps.length} stamps · ${d.photos.length} photos · ${d.votesCast} votes`}
      </p>
    </div>
  );
}
