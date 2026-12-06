"use client";

import { useSyncExternalStore } from "react";
import { EMPTY_DRAFT, type Draft } from "./validate";

/**
 * The half-filled registration form, kept in this browser so a refresh or a trip back to /events
 * doesn't wipe it. Cleared after a successful payment.
 */
const KEY = "techithon27:draft";
const listeners = new Set<() => void>();
let cache: Draft | null = null;

function read(): Draft {
  if (cache) return cache;
  try {
    cache = { ...EMPTY_DRAFT, ...(JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Draft>) };
  } catch {
    cache = EMPTY_DRAFT;
  }
  return cache;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const useDraft = () => useSyncExternalStore(subscribe, read, () => EMPTY_DRAFT);

export function setDraft(patch: Partial<Draft> | ((d: Draft) => Partial<Draft>)) {
  const cur = read();
  cache = { ...cur, ...(typeof patch === "function" ? patch(cur) : patch) };
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* private mode: memory only */
  }
  listeners.forEach((l) => l());
}

export function clearDraft() {
  cache = EMPTY_DRAFT;
  try {
    localStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((l) => l());
}
