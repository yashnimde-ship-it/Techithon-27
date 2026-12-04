import { Badge } from "./Badge";

/** Intro screen: grape field + our badge, then a curved wipe up (pure CSS, ~1.7 s, skipped for reduced motion). */
export function Loader() {
  return (
    <div className="loader" aria-hidden="true">
      <div className="loader__badge">
        <Badge tone="paper" className="size-24 md:size-28" />
      </div>
    </div>
  );
}
