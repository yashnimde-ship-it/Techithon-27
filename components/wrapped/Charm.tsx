/**
 * Fest-status charms: a scalloped sticker badge with one picture per status (D-046).
 * Pictures are Microsoft Fluent Emoji, Flat style (MIT, see public/wrapped/status/LICENSE.txt).
 */
const RING: Record<string, string> = {
  hopper: "var(--sun)",
  loyal: "var(--pink)",
  night: "var(--grape)",
  crowd: "var(--sun)",
  shutter: "var(--tangerine)",
  explorer: "var(--mint)",
  roamer: "var(--sky)",
  vibe: "var(--pink)",
  spectator: "var(--sun)",
};
const LABEL: Record<string, string> = {
  hopper: "kangaroo",
  loyal: "laptop",
  night: "owl",
  crowd: "microphone",
  shutter: "camera with flash",
  explorer: "rocket",
  roamer: "compass",
  vibe: "headphones",
  spectator: "megaphone",
};

export function Charm({ kind }: { kind: string }) {
  const key = kind in RING ? kind : "spectator";
  const teeth = 18;
  const scallop = Array.from({ length: teeth * 2 }, (_, i) => {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const r = i % 2 ? 88 : 96;
    return `${(100 + r * Math.cos(a)).toFixed(1)},${(100 + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={`${LABEL[key]} charm`} className="w-full">
      <polygon points={scallop} fill="var(--paper)" stroke="var(--ink)" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="100" cy="100" r="70" fill={RING[key]} stroke="var(--ink)" strokeWidth="5" />
      <circle cx="100" cy="100" r="62" fill="var(--paper)" />
      <image href={`/wrapped/status/${key}.svg`} x="54" y="54" width="92" height="92" preserveAspectRatio="xMidYMid meet" />
    </svg>
  );
}
