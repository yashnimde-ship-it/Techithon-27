/** Round event "label" disc (our analogue of a tape-roll label). Pure SVG. */
export function EventDisc({
  name,
  tag,
  ring,
  face,
  ink = "var(--ink)",
  className = "",
  id,
}: {
  name: string;
  tag: string;
  ring: string;
  face: string;
  ink?: string;
  className?: string;
  id: string;
}) {
  const words = name.toUpperCase().split(" ");
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={`${name} disc`}>
      <defs>
        <path id={`ring-${id}`} d="M 100 100 m -78 0 a 78 78 0 1 1 156 0 a 78 78 0 1 1 -156 0" />
      </defs>
      <circle cx="100" cy="100" r="98" fill={ring} />
      <circle cx="100" cy="100" r="70" fill={face} />
      <path d="M86 50 Q100 36 114 50 Q100 44 86 50Z" fill={ring} />
      <text style={{ font: "800 11px var(--font-archivo), sans-serif", letterSpacing: "1.5px" }} fill={ink}>
        <textPath href={`#ring-${id}`} startOffset="2%">
          TECHITHON&apos;27 · ATHARVA UNIVERSITY · {tag.toUpperCase()} · ARENA ·
        </textPath>
      </text>
      {words.map((w, i) => (
        <text
          key={w}
          x="100"
          y={104 + (i - (words.length - 1) / 2) * 30}
          textAnchor="middle"
          fill={ink}
          style={{ font: "900 32px var(--font-archivo), sans-serif", fontStretch: "64%", letterSpacing: "-0.5px" }}
        >
          {w}
        </text>
      ))}
      <rect x="76" y={130 + (words.length - 1) * 8} width="48" height="12" rx="2" fill={ink} opacity="0.85" />
    </svg>
  );
}
