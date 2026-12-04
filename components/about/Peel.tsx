import type { CSSProperties } from "react";

/** Translucent tape strip whose free end lifts when hovered (reference: peel tape). */
export function Peel({ style, className = "" }: { style: CSSProperties; className?: string }) {
  return (
    <span aria-hidden="true" className={`group/peel absolute z-20 block ${className}`} style={style}>
      <span className="tape block size-full transition-transform duration-300 ease-[var(--ease-bounce)] group-hover/peel:-translate-y-1 group-hover/peel:rotate-3" />
    </span>
  );
}
