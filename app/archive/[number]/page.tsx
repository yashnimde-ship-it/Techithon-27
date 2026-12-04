import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BracketLink } from "@/components/ui/BracketLink";
import { getPhotoWithNeighbours } from "@/lib/archive/data";
import { eventName } from "@/lib/archive/events";
import { padNumber } from "@/lib/archive/types";

export const metadata: Metadata = { title: "Archive entry" };

async function Entry({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const n = Number.parseInt(number, 10);
  if (!Number.isFinite(n) || n < 1) notFound();
  const result = await getPhotoWithNeighbours(n);
  if (!result) notFound();
  const { photo, newer, older } = result;
  const ev = eventName(photo.eventSlug);

  return (
    <article className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:gap-12">
      <div className="flex items-start justify-center bg-paper-dark">
        <img
          src={photo.full}
          alt={photo.caption ? `${photo.caption}, by ${photo.name}` : `Photo by ${photo.name}`}
          width={photo.width}
          height={photo.height}
          className="block h-auto max-h-[78svh] w-auto max-w-full object-contain"
        />
      </div>

      <div className="flex flex-col gap-6">
        <p className="font-display text-[length:var(--text-h1)]">#{padNumber(photo.number)}</p>
        <dl className="mono-label grid grid-cols-[6rem_1fr] gap-y-2">
          <dt className="text-muted">By</dt>
          <dd>{photo.name}</dd>
          {ev && (
            <>
              <dt className="text-muted">Event</dt>
              <dd>{ev}</dd>
            </>
          )}
          {photo.caption && (
            <>
              <dt className="text-muted">Caption</dt>
              <dd className="normal-case">{photo.caption}</dd>
            </>
          )}
        </dl>
        <nav className="flex flex-wrap gap-x-4" aria-label="Entry navigation">
          {newer && <BracketLink href={`/archive/${newer.number}`}>← #{padNumber(newer.number)}</BracketLink>}
          {older && <BracketLink href={`/archive/${older.number}`}>#{padNumber(older.number)} →</BracketLink>}
        </nav>
      </div>
    </article>
  );
}

export default function EntryPage({ params }: PageProps<"/archive/[number]">) {
  return (
    <main className="px-4 pt-20 pb-16 md:px-8 lg:px-12">
      <Link href="/archive" className="mono-label mb-6 inline-flex min-h-11 items-center hover:text-signal">
        ← Back to the archive
      </Link>
      <Suspense fallback={<p className="mono-label text-muted">Loading entry…</p>}>
        <Entry params={params} />
      </Suspense>
    </main>
  );
}
