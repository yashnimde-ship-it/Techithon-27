"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Result = {
  result: "ok" | "duplicate" | "invalid" | "unpaid" | "not_registered" | "error";
  message?: string;
  error?: string;
  name?: string;
  code?: string;
  college?: string;
  events?: string[];
  at?: string;
  by?: string;
};
type Detector = { detect: (src: CanvasImageSource) => Promise<{ rawValue: string }[]> };

const TONE: Record<Result["result"], string> = {
  ok: "bg-mint",
  duplicate: "bg-sun",
  invalid: "bg-blush",
  unpaid: "bg-blush",
  not_registered: "bg-blush",
  error: "bg-blush",
};
const TITLE: Record<Result["result"], string> = {
  ok: "✓ Checked in",
  duplicate: "Already checked in",
  invalid: "✕ Invalid pass",
  unpaid: "✕ Not paid",
  not_registered: "✕ Not registered here",
  error: "Couldn't check",
};
const time = (iso?: string) =>
  iso ? new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "";

/**
 * Door scanner (D-031). Reads the pass QR with the phone's back camera: the browser's own
 * BarcodeDetector where it exists (Chrome on Android), jsQR otherwise (iPhone Safari). The server
 * decides everything; this page only shows the answer, big enough to read at arm's length.
 */
export function Scanner({ email, role, events }: { email: string; role: "admin" | "volunteer"; events: { slug: string; name: string }[] }) {
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const lastRead = useRef<{ v: string; t: number }>({ v: "", t: 0 });
  const busy = useRef(false);
  const [event, setEvent] = useState("gate");
  const eventRef = useRef(event);
  const [camera, setCamera] = useState<"off" | "starting" | "on" | "denied">("off");
  const [result, setResult] = useState<Result | null>(null);
  const [recent, setRecent] = useState<(Result & { t: number })[]>([]);
  const [manual, setManual] = useState("");

  useEffect(() => {
    eventRef.current = event;
  }, [event]);

  const check = useCallback(async (value: string) => {
    if (busy.current) return;
    busy.current = true;
    const res = await fetch("/api/scan", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ value, event: eventRef.current }),
    }).catch(() => null);
    const r = ((await res?.json().catch(() => null)) as Result | null) ?? { result: "error", error: "No connection. Try again." };
    setResult(r);
    setRecent((l) => [{ ...r, t: Date.now() }, ...l].slice(0, 6));
    try {
      navigator.vibrate?.(r.result === "ok" ? 80 : [60, 60, 60]);
    } catch {
      /* not supported */
    }
    // hold the answer on screen briefly before the next scan
    setTimeout(() => (busy.current = false), 1800);
  }, []);

  const stop = useCallback(() => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setCamera("off");
  }, []);

  const start = useCallback(async () => {
    setCamera("starting");
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
    } catch {
      setCamera("denied");
      return;
    }
    const v = video.current!;
    v.srcObject = stream.current;
    await v.play().catch(() => {});
    setCamera("on");

    const BD = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
    const detector: Detector | null = BD ? new BD({ formats: ["qr_code"] }) : null;
    const jsQR = detector ? null : (await import("jsqr")).default;
    const ctx = canvas.current!.getContext("2d", { willReadFrequently: true })!;

    const tick = async () => {
      if (!stream.current) return;
      if (v.readyState >= 2 && !busy.current) {
        const scale = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight));
        const w = Math.round(v.videoWidth * scale);
        const h = Math.round(v.videoHeight * scale);
        canvas.current!.width = w;
        canvas.current!.height = h;
        ctx.drawImage(v, 0, 0, w, h);
        let text: string | null = null;
        if (detector) text = (await detector.detect(canvas.current!).catch(() => []))[0]?.rawValue ?? null;
        else if (jsQR) text = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "dontInvert" })?.data ?? null;
        const now = Date.now();
        // the same QR held in front of the camera only counts once every 4 s
        if (text && !(text === lastRead.current.v && now - lastRead.current.t < 4000)) {
          lastRead.current = { v: text, t: now };
          void check(text);
        }
      }
      setTimeout(tick, 160);
    };
    tick();
  }, [check]);

  useEffect(() => stop, [stop]);

  const signOut = async () => {
    stop();
    await createClient().auth.signOut();
    window.location.reload();
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className={`mono-sm rounded-full px-3 py-1 ${role === "admin" ? "bg-sun" : "bg-mint"}`}>
          Signed in as {role === "admin" ? "organiser" : "volunteer"}: <b>{email}</b>
        </p>
        <button type="button" onClick={signOut} className="mono-label cursor-pointer underline underline-offset-4">
          Sign out
        </button>
      </div>

      <label className="flex flex-col gap-2">
        <span className="mono-label">Checking in for</span>
        <select
          value={event}
          onChange={(e) => {
            setEvent(e.target.value);
            setResult(null);
          }}
          className="w-full rounded-2xl border-2 border-ink bg-paper px-4 py-3 text-base font-bold"
        >
          <option value="gate">Main gate (entry)</option>
          {events.map((e) => (
            <option key={e.slug} value={e.slug}>
              {e.name}
            </option>
          ))}
        </select>
      </label>

      <div className="relative aspect-square w-full overflow-hidden rounded-[1.4rem] border-[3px] border-ink bg-ink">
        <video ref={video} playsInline muted className={`size-full object-cover ${camera === "on" ? "" : "hidden"}`} aria-label="Camera preview" />
        <canvas ref={canvas} className="hidden" />
        {camera === "on" && <div aria-hidden="true" className="pointer-events-none absolute inset-[18%] rounded-3xl border-4 border-dashed border-paper/80" />}
        {camera !== "on" && (
          <div className="absolute inset-0 grid place-items-center p-6 text-center text-paper">
            {camera === "denied" ? (
              <p>
                Camera blocked. Allow camera access for this site in your browser settings, or type the pass code below.
              </p>
            ) : (
              <button type="button" onClick={start} disabled={camera === "starting"} className="pill pill--paper h-14 cursor-pointer px-8 text-lg">
                {camera === "starting" ? "Starting camera…" : "📷 Start scanning"}
              </button>
            )}
          </div>
        )}
      </div>

      <div aria-live="assertive" aria-atomic="true">
        {result && (
          <div className={`rounded-[1.4rem] border-[3px] border-ink p-5 ${TONE[result.result]}`}>
            <p className="font-display text-3xl leading-none">{TITLE[result.result]}</p>
            {result.name && (
              <p className="mt-3 text-2xl font-bold">
                {result.name} <span className="mono-sm">{result.code}</span>
              </p>
            )}
            {result.college && <p className="text-sm">{result.college}</p>}
            <p className="mt-2">
              {result.result === "duplicate"
                ? `First scanned at ${time(result.at)}${result.by ? ` by ${result.by}` : ""}.`
                : (result.error ?? result.message)}
            </p>
            {!!result.events?.length && <p className="mono-sm mt-2">Events: {result.events.join(" · ")}</p>}
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (manual.trim()) void check(manual.trim()).then(() => setManual(""));
        }}
        className="flex gap-2"
      >
        <label htmlFor="manual-code" className="sr-only">
          Pass code
        </label>
        <input
          id="manual-code"
          value={manual}
          onChange={(e) => setManual(e.target.value)}
          placeholder="Or type pass code: TEC-0001"
          autoCapitalize="characters"
          className="min-w-0 flex-1 rounded-full border-2 border-ink bg-paper px-4 py-3 text-base"
        />
        <button type="submit" className="pill pill--ink h-12 cursor-pointer px-5">
          Check
        </button>
      </form>

      {camera === "on" && (
        <button type="button" onClick={stop} className="mono-label cursor-pointer self-start underline underline-offset-4">
          Stop camera
        </button>
      )}

      {recent.length > 0 && (
        <section>
          <h2 className="mono-label mb-2">Recent scans</h2>
          <ul className="flex flex-col gap-1.5">
            {recent.map((r) => (
              <li key={r.t} className="flex items-center justify-between gap-3 rounded-xl bg-paper-dark px-3 py-2 text-sm">
                <span className="truncate">{r.name ?? r.message ?? r.error}</span>
                <span className={`mono-sm shrink-0 rounded-full px-2 ${TONE[r.result]}`}>{TITLE[r.result].replace(/^[✓✕] /, "")}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
