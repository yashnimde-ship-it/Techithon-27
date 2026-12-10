/**
 * "Your soundtrack" slide data: a SNAPSHOT of the organiser's real Spotify top artists/tracks
 * (long-term, ~1 year), read via Composio on 10 Dec 2026 with his consent. Used only in the demo
 * story. Names + open.spotify.com links only; no Spotify artwork is copied.
 * Students' own Spotify data would need "Log in with Spotify" on the site (not built; D-019).
 */
export type Soundtrack = {
  source: string;
  artists: { name: string; url: string }[];
  tracks: { name: string; by: string; url: string }[];
  totals: { artists: number; tracks: number };
};

export const DEMO_SOUNDTRACK: Soundtrack = {
  source: "Spotify · last ~12 months · snapshot 10 Dec 2026",
  artists: [
    { name: "Pritam", url: "https://open.spotify.com/artist/1wRPtKGflJrBx9BmLsSwlU" },
    { name: "Arijit Singh", url: "https://open.spotify.com/artist/4YRxDV8wJFPHPTeXepOstw" },
    { name: "Vishal-Shekhar", url: "https://open.spotify.com/artist/6Mv8GjQa7LKUGCAqa9qqdb" },
    { name: "KK", url: "https://open.spotify.com/artist/4fEkbug6kZzzJ8eYX6Kbbp" },
    { name: "Shashwat Sachdev", url: "https://open.spotify.com/artist/465OXuCU8YZNmVG1leLwQ9" },
  ],
  tracks: [
    { name: "Yeh Fitoor Mera", by: "Amit Trivedi, Arijit Singh", url: "https://open.spotify.com/track/7kvLAPEnEPlSbhZDlHFv0p" },
    { name: "Gehra Hua", by: "Shashwat Sachdev, Arijit Singh", url: "https://open.spotify.com/track/0Y6YW1552df031DjV8qBHv" },
    { name: "Tum Ho", by: "Mohit Chauhan, Suzanne D'Mello", url: "https://open.spotify.com/track/7uNnlVit5qDvfOje0pqICF" },
    { name: "Tu Hi Meri Shab Hai", by: "Pritam, KK", url: "https://open.spotify.com/track/1ufeADg0jivKpOFiAv3PYg" },
    { name: "Phir Le Aya Dil (Reprise)", by: "Pritam, Arijit Singh", url: "https://open.spotify.com/track/7fpWJr5shT90KiCHXKHxch" },
  ],
  totals: { artists: 45, tracks: 670 },
};
