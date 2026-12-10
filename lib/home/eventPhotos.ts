import { unsplashUrl } from "./wordPics";

type Pic = { id: string; alt: string };

/** Two topic photos per event (Unsplash License, hand-picked from the word-list set, credited in
 *  the footer; D-025). [0] is the main one (homepage line-up, About left card), [1] the second
 *  angle (About right card), so both About cards always show the event on screen. */
export const EVENT_PHOTOS: Record<string, [Pic, Pic]> = {
  "code-sprint": [
    { id: "1555066931-4365d14bab8c", alt: "Laptop showing code" },
    { id: "1607799279861-4dd421887fb3", alt: "Laptop screen with colourful code" },
  ],
  "robo-race": [
    { id: "1775826476148-1e35e8a74f09", alt: "Competition robot" },
    { id: "1775826476139-b5968f28ebdb", alt: "Robot with yellow wheels on a mat" },
  ],
  "hack-24": [
    { id: "1504384764586-bb4cdc1707b0", alt: "Coder typing on a laptop late at night" },
    { id: "1731160807880-daf859b64420", alt: "Students at tables with laptops" },
  ],
  "tech-quiz": [
    { id: "1701688821013-232a313f8cf8", alt: "Students seated at desks in a hall" },
    { id: "1659080907377-ee6a57fb6b9c", alt: "Student holding a trophy" },
  ],
  "gaming-arena": [
    { id: "1758410473735-c76baff30a79", alt: "People playing video games" },
    { id: "1636487658582-96efd1693bcb", alt: "Gamer at a monitor with purple lights" },
  ],
  "design-duel": [
    { id: "1586717791821-3f44a563fa4c", alt: "Wireframes on a tablet with a stylus" },
    { id: "1587440871875-191322ee64b0", alt: "Team sketching ideas on paper" },
  ],
};

/** Main photo per event (homepage line-up). */
export const EVENT_PHOTO: Record<string, Pic> = Object.fromEntries(
  Object.entries(EVENT_PHOTOS).map(([slug, [main]]) => [slug, main]),
);

export const eventPic = (slug: string, which: 0 | 1, w: number, h: number) => {
  const p = EVENT_PHOTOS[slug]?.[which];
  return p ? { src: unsplashUrl(p.id, w, h), alt: p.alt } : null;
};
