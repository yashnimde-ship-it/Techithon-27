import type { Metadata } from "next";
import { RegisterFlow } from "@/components/events/RegisterFlow";

export const metadata: Metadata = {
  title: "Register",
  description: "Review your TECHITHON'27 pass, add your details and pay once for every event.",
};

export default function RegisterPage() {
  return <RegisterFlow />;
}
