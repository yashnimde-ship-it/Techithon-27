export type SongSource = "itunes" | "spotify";

export type Song = {
  id: string;
  number: number;
  source: SongSource;
  externalId: string;
  title: string;
  artist: string;
  cover: string;
  preview: string | null;
  externalUrl: string;
  addedBy: string;
  dedication: string | null;
  votes: number;
  createdAt: string;
  demo?: boolean;
};

export type SongRow = {
  id: string;
  number: number | null;
  source: SongSource;
  external_id: string;
  title: string;
  artist: string;
  cover_url: string;
  preview_url: string | null;
  external_url: string;
  added_by: string;
  dedication: string | null;
  votes: number;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  approved_at: string | null;
};

/** A search/resolve result before a student adds it. */
export type TrackCandidate = {
  source: SongSource;
  externalId: string;
  title: string;
  artist: string;
  cover: string;
  preview: string | null;
  externalUrl: string;
};

export const rowToSong = (r: SongRow): Song => ({
  id: r.id,
  number: r.number ?? 0,
  source: r.source,
  externalId: r.external_id,
  title: r.title,
  artist: r.artist,
  cover: r.cover_url,
  preview: r.preview_url,
  externalUrl: r.external_url,
  addedBy: r.added_by,
  dedication: r.dedication,
  votes: r.votes,
  createdAt: r.approved_at ?? r.created_at,
});

/** Columns the public (anon) role may read (D-037). Never `*`: submitter_hash stays server-only. */
export const SONG_PUBLIC_COLUMNS =
  "id, number, source, external_id, title, artist, cover_url, preview_url, external_url, added_by, dedication, votes, status, created_at, approved_at";
