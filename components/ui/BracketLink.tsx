import Link from "next/link";
import type { ComponentProps } from "react";

type Props = ComponentProps<typeof Link> & { active?: boolean };

/** `[ GRID ]` style link. Active = underlined ink, hover = signal. */
export function BracketLink({ active, className = "", children, ...rest }: Props) {
  return (
    <Link
      {...rest}
      aria-current={active ? "page" : undefined}
      className={`mono-label inline-flex min-h-11 items-center gap-1 whitespace-nowrap transition-colors duration-200 hover:text-signal ${className}`}
    >
      <span aria-hidden="true">[</span>
      <span className={active ? "underline decoration-1 underline-offset-4" : ""}>{children}</span>
      <span aria-hidden="true">]</span>
    </Link>
  );
}

export function BracketButton({
  active,
  className = "",
  children,
  ...rest
}: ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      aria-pressed={active}
      className={`mono-label inline-flex min-h-11 cursor-pointer items-center gap-1 whitespace-nowrap transition-colors duration-200 hover:text-signal ${className}`}
    >
      <span aria-hidden="true">[</span>
      <span className={active ? "underline decoration-1 underline-offset-4" : ""}>{children}</span>
      <span aria-hidden="true">]</span>
    </button>
  );
}
