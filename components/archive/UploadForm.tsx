"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ARCHIVE_EVENTS } from "@/lib/archive/events";
import { prepareImage, type PreparedImage } from "@/lib/image";

type State =
  | { kind: "idle" }
  | { kind: "preparing" }
  | { kind: "uploading" }
  | { kind: "done" }
  | { kind: "error"; message: string };

const field = "w-full border border-line bg-paper-dark px-3 py-3 text-base outline-none focus:border-ink";

export function UploadForm({ demo }: { demo: boolean }) {
  const [prepared, setPrepared] = useState<PreparedImage | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [state, setState] = useState<State>({ kind: "idle" });
  const [online, setOnline] = useState(true);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const onPick = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setState({ kind: "error", message: "That file isn't an image." });
      return;
    }
    setState({ kind: "preparing" });
    try {
      const img = await prepareImage(file);
      setPrepared(img);
      setPreview(URL.createObjectURL(img.thumb));
      setState({ kind: "idle" });
    } catch {
      setPrepared(null);
      setState({
        kind: "error",
        message: "Couldn't read that photo. Try another one, or a JPEG/PNG.",
      });
    }
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!prepared) {
      setState({ kind: "error", message: "Pick a photo first." });
      return;
    }
    const data = new FormData(e.currentTarget);
    const body = new FormData();
    body.set("full", prepared.full);
    body.set("thumb", prepared.thumb);
    body.set("width", String(prepared.width));
    body.set("height", String(prepared.height));
    body.set("name", String(data.get("name") ?? ""));
    body.set("caption", String(data.get("caption") ?? ""));
    body.set("event", String(data.get("event") ?? ""));
    body.set("consent", data.get("consent") === "on" ? "true" : "false");

    setState({ kind: "uploading" });
    try {
      const res = await fetch("/api/archive/upload", { method: "POST", body });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setState({ kind: "error", message: json.error ?? "Upload failed. Try again." });
        return;
      }
      setState({ kind: "done" });
    } catch {
      setState({ kind: "error", message: "Network error. Check your connection and try again." });
    }
  };

  if (state.kind === "done") {
    return (
      <div className="flex flex-col gap-6">
        <p className="font-display text-[length:var(--text-h1)]">#Pending</p>
        <p className="max-w-md leading-relaxed">
          Your photo is in the queue. It&apos;ll appear in the Archive with its own number once an
          organiser approves it.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/archive"
            className="mono-label inline-flex min-h-11 items-center border border-ink bg-ink px-5 text-paper transition-colors hover:border-signal hover:bg-signal"
          >
            Back to the archive
          </Link>
          <button
            type="button"
            onClick={() => {
              setPrepared(null);
              setPreview(null);
              setState({ kind: "idle" });
            }}
            className="mono-label inline-flex min-h-11 cursor-pointer items-center border border-ink px-5 transition-colors hover:border-signal hover:text-signal"
          >
            Upload another
          </button>
        </div>
      </div>
    );
  }

  const busy = state.kind === "preparing" || state.kind === "uploading";

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
      {demo && (
        <p className="mono-label border border-signal px-3 py-2">
          Demo mode: uploads switch on once Supabase is connected.
        </p>
      )}

      {/* Photo */}
      <div className="flex flex-col gap-2">
        <span className="mono-label">Photo *</span>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="halftone relative flex aspect-[4/3] w-full cursor-pointer items-center justify-center overflow-hidden border border-ink bg-paper-dark"
        >
          {preview ? (
            <img src={preview} alt="Selected photo preview" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <span className="mono-label bg-paper px-3 py-2">
              {state.kind === "preparing" ? "Preparing photo…" : "[ Take or choose a photo ]"}
            </span>
          )}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => onPick(e.target.files?.[0])}
        />
        {preview && (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="mono-label self-start min-h-11 cursor-pointer hover:text-signal"
          >
            [ Change photo ]
          </button>
        )}
      </div>

      <label className="flex flex-col gap-2">
        <span className="mono-label">Your name *</span>
        <input name="name" required maxLength={40} autoComplete="name" className={field} />
      </label>

      <label className="flex flex-col gap-2">
        <span className="mono-label">Caption</span>
        <input name="caption" maxLength={120} className={field} placeholder="What's happening here?" />
      </label>

      <label className="flex flex-col gap-2">
        <span className="mono-label">Event</span>
        <select name="event" defaultValue="" className={`${field} cursor-pointer`}>
          <option value="">— None —</option>
          {ARCHIVE_EVENTS.map((e) => (
            <option key={e.slug} value={e.slug}>
              {e.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex cursor-pointer items-start gap-3">
        <input name="consent" type="checkbox" required className="mt-1 size-5 shrink-0 cursor-pointer accent-ink" />
        <span className="text-sm leading-relaxed">
          I took this photo and everyone in it agreed to it being shared on the TECHITHON&apos;27
          website. I can ask the organisers to remove it at any time.
        </span>
      </label>

      {state.kind === "error" && (
        <p role="alert" className="mono-label border-l-2 border-signal pl-2">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={busy || !online || demo}
        className="mono-label inline-flex min-h-12 cursor-pointer items-center justify-center border border-ink bg-ink px-6 text-paper transition-colors hover:border-signal hover:bg-signal disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-ink disabled:hover:bg-ink"
      >
        {!online ? "Offline" : state.kind === "uploading" ? "Uploading…" : "Submit to the archive"}
      </button>

      <p className="mono-sm text-muted uppercase">
        Up to 3 photos per person · reviewed before they go public · we only store your name and the photo.
      </p>
    </form>
  );
}
