import { connection } from "next/server";
import { fetchTaken } from "@/lib/events/seats";

/** Seats taken per event. Public numbers only (the SQL function never returns names or emails). */
export async function GET() {
  await connection(); // always live: seat counts change every minute
  return Response.json(await fetchTaken(), { headers: { "cache-control": "no-store" } });
}
