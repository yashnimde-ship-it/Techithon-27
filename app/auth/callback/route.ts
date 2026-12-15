import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Magic-link landing: exchange the code for a session cookie, then go to `next`. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  // Only our own sign-in destinations: a prefix check let "/\evil.com" through, which browsers read as //evil.com
  const nextParam = url.searchParams.get("next") ?? "";
  const next = /^\/(scan|admin\/(archive|jukebox|stamps|volunteers))$/.test(nextParam) ? nextParam : "/admin/archive";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, url.origin));
  }
  return NextResponse.redirect(new URL(`${next}?error=link`, url.origin)); // back to where they came from (admin or scanner)
}
