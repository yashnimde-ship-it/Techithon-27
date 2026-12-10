/**
 * QR stamp spots around campus (D-023). Scanning a spot's poster stamps the phone; the stamps
 * feed "Wrapped on this phone" for walk-in visitors who never bought a pass.
 * SAMPLE spots: organisers rename these to real campus places (we don't invent campus facts).
 */
export type Spot = { slug: string; name: string; hint: string; ring: string; face: string };

export const SPOTS_ARE_SAMPLE = true;

export const SPOTS: Spot[] = [
  { slug: "main-gate", name: "Main gate", hint: "Where every fest day starts", ring: "var(--sun)", face: "var(--paper)" },
  { slug: "info-desk", name: "Atharva info desk", hint: "Courses, clubs, campus tours", ring: "var(--grape)", face: "var(--paper)" },
  { slug: "food-court", name: "Food court", hint: "Refuel between rounds", ring: "var(--tangerine)", face: "var(--paper)" },
  { slug: "dj-stage", name: "DJ night stage", hint: "Where the Jukebox plays", ring: "var(--pink)", face: "var(--paper)" },
  { slug: "hack-hall", name: "Hackathon hall", hint: "Peek at the overnight build", ring: "var(--sky)", face: "var(--paper)" },
  { slug: "gaming-zone", name: "Gaming zone", hint: "Queue up, play a round", ring: "var(--mint)", face: "var(--paper)" },
  { slug: "photo-booth", name: "Photo booth", hint: "Snap one for the Archive", ring: "var(--lilac)", face: "var(--paper)" },
  { slug: "robo-pit", name: "Robotics pit", hint: "Watch the bots battle", ring: "var(--tangerine)", face: "var(--paper)" },
];

export const spotBySlug = (slug: string) => SPOTS.find((s) => s.slug === slug);
