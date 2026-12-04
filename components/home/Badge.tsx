/** Our round mark: T'27 inside a ring (used for loader, sticky badge, section stamps). */
export function Badge({ className = "", tone = "ink" }: { className?: string; tone?: "ink" | "paper" }) {
  const c = tone === "ink" ? "var(--ink)" : "var(--paper)";
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      <circle cx="50" cy="50" r="44" fill="none" stroke={c} strokeWidth="6" />
      <text
        x="50"
        y="61"
        textAnchor="middle"
        fill={c}
        style={{ font: "900 31px var(--font-archivo), sans-serif", letterSpacing: "-1.5px", fontStretch: "112%" }}
      >
        T&apos;27
      </text>
      <path d="M50 8 C58 14 58 22 50 24 C42 22 42 14 50 8Z" fill="var(--pink)" />
    </svg>
  );
}

/** Ring of text around the badge ("Why TECHITHON'27?" emblem). */
export function Emblem({ text, className = "" }: { text: string; className?: string }) {
  return (
    <svg viewBox="0 0 400 400" aria-label={text} role="img" className={className}>
      <defs>
        <path id="emblem-arc" d="M 60 215 A 140 140 0 0 1 340 215" />
      </defs>
      <text style={{ font: "900 46px var(--font-archivo), sans-serif", fontStretch: "112%", letterSpacing: "-1px" }} fill="var(--grape)">
        <textPath href="#emblem-arc" startOffset="50%" textAnchor="middle">
          {text}
        </textPath>
      </text>
      <circle cx="200" cy="260" r="118" fill="none" stroke="var(--grape)" strokeWidth="16" />
      <text
        x="200"
        y="300"
        textAnchor="middle"
        fill="var(--grape)"
        style={{ font: "900 104px var(--font-archivo), sans-serif", fontStretch: "112%", letterSpacing: "-5px" }}
      >
        T&apos;27
      </text>
      <path d="M200 150 C222 166 222 188 200 194 C178 188 178 166 200 150Z" fill="var(--pink)" />
    </svg>
  );
}
