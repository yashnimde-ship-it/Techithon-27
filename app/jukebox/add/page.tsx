import type { Metadata } from "next";
import Link from "next/link";
import { AddSongForm } from "@/components/jukebox/AddSongForm";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Add a song",
  description: "Add the song that should play at TECHITHON'27.",
};

export default function AddSongPage() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 pt-20 pb-16 md:px-8">
      <Link href="/jukebox" className="mono-label mb-6 inline-flex min-h-11 items-center hover:opacity-60">
        ← Back to the jukebox
      </Link>
      <h1 className="font-display mb-3 text-[length:var(--text-h1)]">Add a song</h1>
      <p className="mb-10 max-w-md leading-relaxed">
        Which song should play at TECHITHON&apos;27? Once approved it becomes a disc on the wall, and
        the most-voted songs make the DJ-night playlist.
      </p>
      <AddSongForm demo={!isSupabaseConfigured()} />
    </main>
  );
}
