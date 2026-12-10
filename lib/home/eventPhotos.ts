import { unsplashUrl } from "./wordPics";

/** Topic photos per event (Unsplash License, hand-picked, credited in the footer; D-025).
 *  Shared by the homepage line-up and the About arenas. */
export const EVENT_PHOTO: Record<string, { id: string; alt: string }> = {
  "code-sprint": { id: "1555066931-4365d14bab8c", alt: "Laptop showing code" },
  "robo-race": { id: "1775826476148-1e35e8a74f09", alt: "Competition robot" },
  "hack-24": { id: "1504384764586-bb4cdc1707b0", alt: "Coder typing on a laptop late at night" },
  "tech-quiz": { id: "1701688821013-232a313f8cf8", alt: "Students seated at desks in a hall" },
  "gaming-arena": { id: "1758410473735-c76baff30a79", alt: "People playing video games" },
  "design-duel": { id: "1586717791821-3f44a563fa4c", alt: "Wireframes on a tablet with a stylus" },
};

export const eventPhotoUrl = (slug: string, w: number, h: number) => {
  const p = EVENT_PHOTO[slug];
  return p ? unsplashUrl(p.id, w, h) : null;
};
