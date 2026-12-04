import type { Metadata } from "next";
import { Suspense } from "react";
import { ArchiveBrowser } from "@/components/archive/ArchiveBrowser";
import { getArchive } from "@/lib/archive/data";

export const metadata: Metadata = {
  title: "The Archive",
  description: "Every TECHITHON'27 moment, uploaded by the people who were there.",
};

async function ArchiveLoader() {
  const { photos, demo } = await getArchive();
  return <ArchiveBrowser initialPhotos={photos} demo={demo} />;
}

export default function ArchivePage() {
  return (
    <>
      <h1 className="sr-only">The Archive</h1>
      <Suspense
        fallback={
          <p className="mono-label fixed inset-0 flex items-center justify-center text-muted">
            Opening the archive…
          </p>
        }
      >
        <ArchiveLoader />
      </Suspense>
    </>
  );
}
