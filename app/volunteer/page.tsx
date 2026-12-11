import type { Metadata } from "next";
import Link from "next/link";
import { VolunteerForm } from "@/components/volunteer/VolunteerForm";

export const metadata: Metadata = {
  title: "Volunteer",
  description: "Help run TECHITHON'27: ask to volunteer and check participants in at the door.",
};

export default function VolunteerPage() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 pt-20 pb-16 md:px-8">
      <Link href="/" className="mono-label mb-6 inline-flex min-h-11 items-center hover:text-signal">
        ← Back to home
      </Link>
      <p className="hand text-2xl text-grape">help run the fest</p>
      <h1 className="font-display mb-3 text-[length:var(--text-h1)]">Volunteer</h1>
      <p className="mb-4 max-w-md leading-relaxed">
        Volunteers check participants in by scanning their pass QR at the door and at each event.
      </p>
      <ol className="mono-label mb-10 flex flex-col gap-2 text-muted">
        <li>1 · Send your name and Gmail below</li>
        <li>2 · An organiser approves you and we email you</li>
        <li>3 · Open the scanner, sign in with the same Gmail, start scanning</li>
      </ol>
      <VolunteerForm />
      <p className="mt-10 text-sm text-muted">
        Already approved?{" "}
        <Link href="/scan" className="underline underline-offset-4 hover:text-signal">
          Open the scanner
        </Link>
      </p>
    </main>
  );
}
