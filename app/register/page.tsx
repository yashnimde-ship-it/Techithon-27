import type { Metadata } from "next";
import { PassReview, StepBar } from "@/components/events/PassReview";

export const metadata: Metadata = {
  title: "Register",
  description: "Review your TECHITHON'27 pass, add your details and pay once for every event.",
};

export default function RegisterPage() {
  return (
    <main className="mx-auto max-w-[72rem] px-4 pb-24 pt-24 sm:px-8 sm:pt-28">
      <StepBar at={0} />
      <h1 className="font-display mt-6 text-[clamp(2.75rem,8vw,6rem)]">Your pass</h1>
      <PassReview />
    </main>
  );
}
