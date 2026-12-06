import { EventDisc } from "@/components/about/EventDisc";
import type { FestEvent } from "@/lib/events/catalog";

/**
 * Our stand-in for Zephyr's event photo: a flat colour tile with the event's disc.
 * Swap in real TECHITHON photos later by adding an `image` to the catalogue.
 */
export function EventArt({ event, size = "card", className = "" }: { event: FestEvent; size?: "card" | "modal" | "thumb"; className?: string }) {
  const dark = event.colour === "bg-ink";
  return (
    <div className={`overflow-hidden ${event.colour} ${/\b(absolute|fixed)\b/.test(className) ? "" : "relative"} ${className}`}>
      {/* loose dotted grid so the tile isn't flat paper */}
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full opacity-25">
        <defs>
          <pattern id={`dots-${event.slug}-${size}`} width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.6" fill={dark ? "var(--paper)" : "var(--ink)"} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#dots-${event.slug}-${size})`} />
      </svg>
      <EventDisc
        id={`${event.slug}-${size}`}
        name={event.name}
        tag={event.category}
        ring={event.ring}
        face="var(--paper)"
        className={
          size === "card"
            ? "event-disc absolute -bottom-10 right-4 w-40 sm:w-44"
            : size === "thumb"
              ? "event-disc absolute left-1/2 top-1/2 w-[92%] -translate-x-1/2 -translate-y-1/2"
              : "event-disc absolute right-4 top-1/2 w-28 -translate-y-1/2 sm:w-36 md:left-1/2 md:right-auto md:w-[62%] md:max-w-72 md:-translate-x-1/2"
        }
      />
    </div>
  );
}
