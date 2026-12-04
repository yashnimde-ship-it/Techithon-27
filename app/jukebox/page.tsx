import type { Metadata } from "next";
import { Suspense } from "react";
import { JukeboxStage } from "@/components/jukebox/JukeboxStage";
import { getJukebox } from "@/lib/jukebox/data";

export const metadata: Metadata = {
  title: "Fest Jukebox",
  description: "Add the song that should play at TECHITHON'27 and vote for the DJ-night playlist.",
};

async function JukeboxLoader() {
  const { songs, demo } = await getJukebox();
  return <JukeboxStage initialSongs={songs} demo={demo} />;
}

export default function JukeboxPage() {
  return (
    <Suspense
      fallback={
        <p className="mono-label fixed inset-0 flex items-center justify-center text-muted">Warming up the jukebox…</p>
      }
    >
      <JukeboxLoader />
    </Suspense>
  );
}
