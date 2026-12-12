import { searchItunes } from "@/lib/jukebox/providers";
import { clientIp } from "@/lib/device";
import { rateLimit } from "@/lib/rate-limit";

/** iTunes search proxy: cached 15 min per query; Apple allows ~20 calls/min overall. */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2 || q.length > 80) return Response.json({ results: [] });
  const limit = await rateLimit(`search:${clientIp(request)}`, 120, 60_000);
  if (!limit.ok) return Response.json({ error: "Searching too fast — wait a few seconds." }, { status: 429 });
  try {
    return Response.json({ results: await searchItunes(q) });
  } catch (e) {
    console.error("[jukebox/search]", (e as Error).message);
    return Response.json({ error: "Song search is unavailable right now." }, { status: 502 });
  }
}
