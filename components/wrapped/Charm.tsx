/** Fest-status charms: scalloped sticker badges drawn here (no outside art). */
export function Charm({ kind }: { kind: string }) {
  const teeth = 18;
  const scallop = Array.from({ length: teeth * 2 }, (_, i) => {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const r = i % 2 ? 88 : 96;
    return `${(100 + r * Math.cos(a)).toFixed(1)},${(100 + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  const fill = { hop: "var(--sun)", heart: "var(--pink)", moon: "var(--grape)", star: "var(--sun)", camera: "var(--tangerine)", spark: "var(--mint)" }[kind] ?? "var(--sun)";
  const ink = kind === "moon" ? "var(--paper)" : "var(--ink)";
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={`${kind} charm`} className="w-full">
      <polygon points={scallop} fill="var(--paper)" stroke="var(--ink)" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="100" cy="100" r="70" fill={fill} stroke="var(--ink)" strokeWidth="5" />
      <g fill="none" stroke={ink} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        {kind === "hop" && <path d="M58 120 q14 -40 28 0 q14 -40 28 0 q14 -40 28 0" />}
        {kind === "heart" && <path d="M100 135 C 55 105 60 68 82 66 C 93 65 100 74 100 82 C 100 74 107 65 118 66 C 140 68 145 105 100 135 Z" fill={ink} />}
        {kind === "moon" && <path d="M118 62 A 42 42 0 1 0 128 128 A 34 34 0 1 1 118 62 Z" fill={ink} />}
        {kind === "star" && <path d="M100 58 L112 88 L144 90 L119 110 L127 141 L100 124 L73 141 L81 110 L56 90 L88 88 Z" fill={ink} />}
        {kind === "camera" && (
          <>
            <rect x="58" y="78" width="84" height="58" rx="12" />
            <path d="M82 78 l6 -12 h24 l6 12" />
            <circle cx="100" cy="107" r="15" />
          </>
        )}
        {kind === "spark" && <path d="M100 56 V144 M56 100 H144 M70 70 L130 130 M130 70 L70 130" />}
      </g>
    </svg>
  );
}
