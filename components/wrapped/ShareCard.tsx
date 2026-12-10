"use client";

import { useState } from "react";
import { fmtDuration, type WrappedData } from "@/lib/wrapped/types";

const W = 1080;
const H = 1920;
const tok = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Left/right poster lists: top events + (Spotify) top artists, or top events + fest bits */
function lists(d: WrappedData) {
  const events = [...d.events].sort((a, b) => b.minutes - a.minutes).map((e) => e.name).slice(0, 5);
  const right = d.soundtrack
    ? { title: "Top artists", items: d.soundtrack.artists.map((a) => a.name).slice(0, 5) }
    : { title: "Highlights", items: [d.song ? `Disc: ${d.song.title}` : "", d.twin ? `Twin: ${d.twin.firstName}` : "", `${d.photos.length} photos`].filter(Boolean) };
  return { left: { title: "Top events", items: events }, right };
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
  const [grape, sun, paper, pink, mint, sky, lilac, tangerine] = ["--grape", "--sun", "--paper", "--pink", "--mint", "--sky", "--lilac", "--tangerine"].map(tok);

  g.fillStyle = "#141118";
  g.fillRect(0, 0, W, H);

  // art block: blurred multi-colour contour rings on grape
  const ax = 90, ay = 150, aw = W - 180, ah = 860;
  g.save();
  g.beginPath();
  g.roundRect(ax, ay, aw, ah, 48);
  g.clip();
  g.fillStyle = grape;
  g.fillRect(ax, ay, aw, ah);
  g.filter = "blur(18px)";
  const pal = [sun, pink, mint, sky, lilac, tangerine];
  for (let i = 9; i >= 0; i--) {
    g.strokeStyle = pal[i % pal.length];
    g.lineWidth = 46;
    g.beginPath();
    for (let s = 0; s <= 90; s++) {
      const th = (s / 90) * Math.PI * 2;
      const r = 60 + i * 70 + (14 + i * 3) * Math.sin(3 * th + i) + (8 + i * 2) * Math.sin(5 * th - i * 2);
      const x = W / 2 + r * Math.cos(th);
      const y = ay + ah / 2 + r * Math.sin(th);
      if (s) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.closePath();
    g.stroke();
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
  text("TECHITHON'27 · WRAPPED", ax + 40, ay + 70, 32, { font: mono, weight: 700 });

  // two lists
  const { left, right } = lists(d);
  const col = (title: string, items: string[], x: number) => {
    text(title, x, 1110, 34, { weight: 700, colour: lilac });
    items.forEach((it, k) => text(`${k + 1}  ${it}`, x, 1170 + k * 60, 40, { weight: 800, max: 400 }));
  };
  col(left.title, left.items, 110);
  col(right.title, right.items, 570);

  // stats
  text("Minutes at the fest", 110, 1560, 34, { weight: 700, colour: lilac });
  text(d.minutes.toLocaleString("en-IN"), 110, 1650, 96, { weight: 900, colour: mint });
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
  const { left, right } = lists(d);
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
      <div className="relative aspect-[9/16] overflow-hidden rounded-[1rem] bg-[#141118] p-[6%] text-left ring-1 ring-paper/15">
        <div className="relative aspect-[1/1] overflow-hidden rounded-[0.7rem] bg-grape">
          <div aria-hidden="true" className="absolute inset-[-30%] rounded-full blur-[10px]" style={{ background: "repeating-radial-gradient(circle, var(--sun) 0 6%, var(--pink) 6% 12%, var(--mint) 12% 18%, var(--sky) 18% 24%, var(--lilac) 24% 30%)" }} />
          <p className="mono-sm relative p-2 text-[0.5rem] text-paper">TECHITHON&apos;27 · WRAPPED</p>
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
            <p className="font-bold text-lilac">Minutes at the fest</p>
            <p className="text-xl font-black text-mint">{d.minutes.toLocaleString("en-IN")}</p>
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
      <p className="mt-2 text-[0.65rem] opacity-50">~{fmtDuration(d.minutes)} · {d.events.length} events</p>
    </div>
  );
}
