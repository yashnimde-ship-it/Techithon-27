import { BracketLink } from "@/components/ui/BracketLink";

export function AdminTabs({ current }: { current: "photos" | "songs" | "stamps" | "volunteers" }) {
  return (
    <nav className="mb-8 flex flex-wrap gap-4" aria-label="Moderation queues">
      <BracketLink href="/admin/archive" active={current === "photos"}>
        Photos
      </BracketLink>
      <BracketLink href="/admin/jukebox" active={current === "songs"}>
        Songs
      </BracketLink>
      <BracketLink href="/admin/stamps" active={current === "stamps"}>
        Stamp posters
      </BracketLink>
      <BracketLink href="/admin/volunteers" active={current === "volunteers"}>
        Volunteers
      </BracketLink>
    </nav>
  );
}
