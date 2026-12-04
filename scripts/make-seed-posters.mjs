// Generates typographic placeholder posters for demo mode (public/seed/*.svg).
// Run: node scripts/make-seed-posters.mjs
import { mkdirSync, writeFileSync } from "node:fs";

// Fest Pop palette (docs/02-DESIGN-SYSTEM.md)
const INK = "#17131C", PAPER = "#FFFBF2";
const BGS = ["#FFC93C", "#7EE6EF", "#FFD8EF", "#B8A6FF", "#3FD394", "#FFE59A", "#17131C", "#FF8A1F"];
const ACCENTS = ["#FF2E8B", "#5A3DF2", "#FF8A1F", "#FF2E8B", "#5A3DF2", "#FF2E8B", "#FFC93C", "#5A3DF2"];
const posters = [
  ["CODE", "SPRINT", "code-sprint"], ["ROBO", "RACE", "robo-race"], ["HACK", "24", "hack-24"],
  ["TECH", "QUIZ", "tech-quiz"], ["GAME", "ARENA", "gaming-arena"], ["DESIGN", "DUEL", "design-duel"],
  ["ATHARVA", "CAMPUS", "campus"], ["BUILD", "BREAK", "hack-24"], ["SIGNAL", "NOISE", "campus"],
  ["DEBUG", "MODE", "code-sprint"], ["MOTOR", "LOGIC", "robo-race"], ["PIXEL", "PUSH", "design-duel"],
  ["BUZZER", "ROUND", "tech-quiz"], ["LAN", "PARTY", "gaming-arena"], ["NIGHT", "SHIFT", "hack-24"],
  ["HELLO", "WORLD", "campus"],
];
const sizes = [[800, 1000], [800, 800], [960, 640], [800, 1100], [800, 900]];

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

mkdirSync("public/seed", { recursive: true });
const manifest = [];

posters.forEach(([a, b, event], i) => {
  const [w, h] = sizes[i % sizes.length];
  const bg = BGS[i % BGS.length], SIGNAL = ACCENTS[i % ACCENTS.length];
  const fg = bg === INK ? PAPER : INK;
  const cx = (0.3 + rnd() * 0.4) * w, cy = (0.25 + rnd() * 0.35) * h, r = (0.18 + rnd() * 0.16) * Math.min(w, h);
  const shape = i % 4;
  const accent =
    shape === 0 ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${SIGNAL}"/>`
    : shape === 1 ? `<rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" rx="${r * 0.45}" fill="${SIGNAL}" transform="rotate(${Math.round(rnd() * 30 - 15)} ${cx} ${cy})"/>`
    : shape === 2 ? `<polygon points="${cx},${cy - r} ${cx + r},${cy + r * 0.8} ${cx - r},${cy + r * 0.8}" fill="${SIGNAL}"/>`
    : `<rect x="0" y="${cy - r * 0.35}" width="${w}" height="${r * 0.7}" fill="${SIGNAL}"/>`;
  const fs = Math.round(Math.min((w * 1.1) / Math.max(a.length, b.length, 4), h * 0.24));
  const num = String(i + 1).padStart(3, "0");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs><pattern id="d" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.2" fill="${fg}" opacity="0.35"/></pattern></defs>
<rect width="${w}" height="${h}" fill="${bg}"/>
<rect x="${w * 0.55}" y="${h * 0.08}" width="${w * 0.4}" height="${h * 0.5}" fill="url(#d)"/>
${accent}
<g font-family="Archivo, 'Arial Black', Arial, sans-serif" font-weight="900" fill="${fg}" letter-spacing="-${fs * 0.04}">
<text x="${w * 0.05}" y="${h * 0.93 - fs * 0.88}" font-size="${fs}">${a}</text>
<text x="${w * 0.05}" y="${h * 0.93}" font-size="${fs}">${b}</text>
</g>
<g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="${Math.round(w * 0.025)}" fill="${fg}" letter-spacing="1">
<text x="${w * 0.05}" y="${h * 0.07}">TECHITHON'27 / ${num}</text>
<text x="${w * 0.95}" y="${h * 0.07}" text-anchor="end">DEMO</text>
</g>
</svg>`;
  writeFileSync(`public/seed/${num}.svg`, svg);
  manifest.push({ number: i + 1, file: `/seed/${num}.svg`, width: w, height: h, event, title: `${a} ${b}` });
});

writeFileSync("lib/archive/seed-manifest.json", JSON.stringify(manifest, null, 2) + "\n");
console.log(`wrote ${manifest.length} posters`);
