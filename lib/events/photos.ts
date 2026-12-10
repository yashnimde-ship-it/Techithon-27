import { unsplashUrl } from "@/lib/home/wordPics";

/**
 * One topic photo per event for the /events directory, pop-up and pass review (Unsplash License,
 * hand-picked in Chrome on 10 Dec 2026, credited in the footer; D-025). Deliberately different from
 * the homepage and About photos so the site never repeats a picture. Swap for real TECHITHON photos
 * after the fest.
 */
const EVENT_PAGE_PHOTO: Record<string, { id: string; alt: string }> = {
  "hack-24": { id: "1631350397792-8e0c2de5b637", alt: "Rows of people working on laptops at a hackathon" },
  "code-sprint": { id: "1515879218367-8466d910aaa4", alt: "Computer screen full of code" },
  "robo-race": { id: "1518314916381-77a37c2a49ae", alt: "Two small wheeled robots" },
  "tech-quiz": { id: "1606595898127-a06c52b4e2b3", alt: "Red neon question mark" },
  "capture-the-flag": { id: "1614064641938-3bbee52942c7", alt: "Red padlock on a keyboard" },
  "design-duel": { id: "1522542550221-31fd19575a2d", alt: "Watercolour wireframe sketches of web pages" },
  "gaming-arena": { id: "1626218174358-7769486c4b79", alt: "Gaming setup with rainbow lights" },
  "bug-hunt": { id: "1763568258388-25a20ddd8a95", alt: "Laptop showing code with a small toy octopus" },
  "campus-hunt": { id: "1566341013475-5a3244e59e1d", alt: "Brass compass on a map" },
};

export const eventPagePhoto = (slug: string, w: number, h: number) => {
  const p = EVENT_PAGE_PHOTO[slug];
  return p ? { src: unsplashUrl(p.id, w, h), alt: p.alt } : null;
};
