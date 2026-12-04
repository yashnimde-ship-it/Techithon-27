import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * Pill link / button (Fest Pop, D-012). Names kept from the earlier "[ BRACKET ]" style so
 * every page restyles in one place. Active = ink pill.
 */
type Tone = "butter" | "cta" | "ink" | "paper";
const toneClass = (tone: Tone = "butter") =>
  tone === "cta" ? "pill pill--cta" : tone === "ink" ? "pill pill--ink" : tone === "paper" ? "pill pill--paper" : "pill";

type LinkProps = ComponentProps<typeof Link> & { active?: boolean; tone?: Tone };

export function BracketLink({ active, tone, className = "", children, ...rest }: LinkProps) {
  return (
    <Link {...rest} aria-current={active ? "page" : undefined} className={`${toneClass(tone)} ${className}`}>
      {children}
    </Link>
  );
}

type ButtonProps = ComponentProps<"button"> & { active?: boolean; tone?: Tone };

export function BracketButton({ active, tone, className = "", children, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      aria-pressed={active}
      className={`${toneClass(tone)} cursor-pointer ${className}`}
    >
      {children}
    </button>
  );
}

export const Pill = BracketLink;
export const PillButton = BracketButton;
