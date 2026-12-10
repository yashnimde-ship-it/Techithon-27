import { BracketLink } from "@/components/ui/BracketLink";

export function AdminTabs({ current }: { current: "photos" | "songs" | "stamps" }) {
  return (
    <nav className="mb-8 flex gap-4" aria-label="Moderation queues">
      <BracketLink href="/admin/archive" active={current === "photos"}>
        Photos
      </BracketLink>
      <BracketLink href="/admin/jukebox" active={current === "songs"}>
        Songs
      </BracketLink>
      <BracketLink href="/admin/stamps" active={current === "stamps"}>
        Stamp posters
      </BracketLink>
    </nav>
  );
}
