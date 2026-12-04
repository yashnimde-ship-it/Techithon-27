import Link from "next/link";
import type { ReactNode } from "react";

type Tone = "pink" | "cta" | "ink" | "paper";

const toneClass = (t: Tone) => (t === "pink" ? "" : `split--${t}`);

/** Label block + separate arrow block. Use for every primary action (D-012). */
export function SplitLink({
  href,
  children,
  tone = "pink",
  size,
  className = "",
}: {
  href: string;
  children: ReactNode;
  tone?: Tone;
  size?: "lg";
  className?: string;
}) {
  return (
    <Link href={href} className={`split ${toneClass(tone)} ${size === "lg" ? "split--lg" : ""} ${className}`}>
      <span>{children}</span>
      <span aria-hidden="true">→</span>
    </Link>
  );
}
