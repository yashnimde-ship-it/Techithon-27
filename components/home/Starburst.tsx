/** Spiky starburst badge for ranks/numbers. */
export function Starburst({ label, className = "", fill = "var(--tangerine)" }: { label: string; className?: string; fill?: string }) {
  const spikes = 18;
  const pts = Array.from({ length: spikes * 2 }, (_, i) => {
    const r = i % 2 ? 41 : 50;
    const a = (i / (spikes * 2)) * Math.PI * 2;
    return `${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <polygon points={pts} fill={fill} />
      <text
        x="50"
        y="62"
        textAnchor="middle"
        fill="var(--ink)"
        style={{ font: "900 34px var(--font-archivo), sans-serif", fontStretch: "112%", letterSpacing: "-1px" }}
      >
        {label}
      </text>
    </svg>
  );
}
