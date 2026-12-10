import { EventDisc } from "@/components/about/EventDisc";
import type { FestEvent } from "@/lib/events/catalog";
import { eventPagePhoto } from "@/lib/events/photos";

const PX = { card: [720, 540], modal: [900, 1100], thumb: [240, 240] } as const;

/**
 * Event tile: a topic photo (lib/events/photos.ts) with the event's disc stuck on it. Falls back to
 * the flat colour tile with dots when an event has no photo yet.
 */
export function EventArt({ event, size = "card", className = "" }: { event: FestEvent; size?: "card" | "modal" | "thumb"; className?: string }) {
  const dark = event.colour === "bg-ink";
  const [w, h] = PX[size];
  const photo = eventPagePhoto(event.slug, w, h);
  return (
    <div className={`overflow-hidden ${event.colour} ${/\b(absolute|fixed)\b/.test(className) ? "" : "relative"} ${className}`}>
      {photo ? (
        <img src={photo.src} alt={photo.alt} loading="lazy" className="absolute inset-0 size-full object-cover" />
      ) : (
        /* loose dotted grid so the tile isn't flat paper */
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full opacity-25">
          <defs>
            <pattern id={`dots-${event.slug}-${size}`} width="18" height="18" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.6" fill={dark ? "var(--paper)" : "var(--ink)"} />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#dots-${event.slug}-${size})`} />
        </svg>
      )}
      {/* the thumb is too small for photo + disc: the photo alone reads better there */}
      {!(photo && size === "thumb") && (
        <EventDisc
          id={`${event.slug}-${size}`}
          name={event.name}
          tag={event.category}
          ring={event.ring}
          face="var(--paper)"
          className={
            size === "card"
              ? photo
                ? "event-disc absolute -bottom-7 right-3 w-28 sm:w-32" // smaller so the photo shows
                : "event-disc absolute -bottom-10 right-4 w-40 sm:w-44"
              : size === "thumb"
                ? "event-disc absolute left-1/2 top-1/2 w-[92%] -translate-x-1/2 -translate-y-1/2"
                : photo
                  ? "event-disc absolute bottom-4 right-4 w-28 sm:w-36 md:w-44"
                  : "event-disc absolute right-4 top-1/2 w-28 -translate-y-1/2 sm:w-36 md:left-1/2 md:right-auto md:w-[62%] md:max-w-72 md:-translate-x-1/2"
          }
        />
      )}
    </div>
  );
}
