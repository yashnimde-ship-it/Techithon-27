import type { Metadata } from "next";
import Link from "next/link";
import { UploadForm } from "@/components/archive/UploadForm";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Upload to the Archive",
  description: "Add your TECHITHON'27 photo to The Archive.",
};

export default function UploadPage() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 pt-20 pb-16 md:px-8">
      <Link href="/archive" className="mono-label mb-6 inline-flex min-h-11 items-center hover:text-signal">
        ← Back to the archive
      </Link>
      <h1 className="font-display mb-3 text-[length:var(--text-h1)]">Add to the archive</h1>
      <p className="mb-10 max-w-md leading-relaxed">
        Snap a moment from TECHITHON&apos;27. Once approved it gets a number and joins the wall.
      </p>
      <UploadForm demo={!isSupabaseConfigured()} />
    </main>
  );
}
