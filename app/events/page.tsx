import type { Metadata } from "next";
import { EventsDirectory } from "@/components/events/EventsDirectory";

export const metadata: Metadata = {
  title: "Events",
  description: "Every TECHITHON'27 event in one place. Filter, add the ones you want to your pass and register once.",
};

export default function EventsPage() {
  return <EventsDirectory />;
}
