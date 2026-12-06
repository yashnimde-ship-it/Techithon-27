"use client";

import { useSyncExternalStore } from "react";
import { bySlug, optionOf } from "./catalog";

/** One line in "Your pass". Prices are looked up from the catalogue, never stored from the browser. */
export type CartLine = { slug: string; option: string };

const KEY = "techithon27:pass";
const listeners = new Set<() => void>();
let cache: CartLine[] | null = null;
const EMPTY: CartLine[] = [];

function read(): CartLine[] {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]") as CartLine[];
    // Drop anything that no longer exists in the catalogue
    cache = Array.isArray(raw) ? raw.filter((l) => bySlug(l.slug) && optionOf(bySlug(l.slug)!, l.option)) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(next: CartLine[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private mode: keep it in memory for this visit */
  }
  listeners.forEach((l) => l());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      fn();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export const cart = {
  add(slug: string, option: string) {
    write([...read().filter((l) => l.slug !== slug), { slug, option }]);
  },
  remove(slug: string) {
    write(read().filter((l) => l.slug !== slug));
  },
  clear() {
    write([]);
  },
};

export const lineTotal = (l: CartLine) => optionOf(bySlug(l.slug)!, l.option)!.price;
export const cartTotal = (lines: CartLine[]) => lines.reduce((s, l) => s + lineTotal(l), 0);
export const rupees = (n: number) => (n === 0 ? "Free" : `₹${n.toLocaleString("en-IN")}`);
