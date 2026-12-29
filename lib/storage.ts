import type { APOD, SavedAPOD, CacheEntry } from "@/types";

const SAVED_KEY = "astrova_saved_apods";
const apodKey = (date: string) => `astrova_apod:${date}`;

function readJSON<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJSON(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable, ignore
  }
}

function isToday(date: string): boolean {
  const todayUTC = new Date().toISOString().slice(0, 10);
  return date === todayUTC;
}

export function getCachedApod(date: string): APOD | null {
  const entry = readJSON<CacheEntry<APOD>>(apodKey(date));
  if (!entry) return null;
  if (isToday(date) && Date.now() - entry.cachedAt > 60 * 60 * 1000) return null;
  return entry.data;
}

export function setCachedApod(date: string, data: APOD): void {
  writeJSON(apodKey(date), { data, cachedAt: Date.now() } satisfies CacheEntry<APOD>);
}

export function getSavedApods(): SavedAPOD[] {
  return readJSON<SavedAPOD[]>(SAVED_KEY) ?? [];
}

export function isApodSaved(date: string): boolean {
  return getSavedApods().some((a) => a.date === date);
}

export function saveApod(apod: APOD): SavedAPOD[] {
  const existing = getSavedApods().filter((a) => a.date !== apod.date);
  const updated: SavedAPOD[] = [{ ...apod, savedAt: Date.now() }, ...existing].sort(
    (a, b) => b.savedAt - a.savedAt
  );
  writeJSON(SAVED_KEY, updated);
  return updated;
}

export function unsaveApod(date: string): SavedAPOD[] {
  const updated = getSavedApods().filter((a) => a.date !== date);
  writeJSON(SAVED_KEY, updated);
  return updated;
}

export function getCachedJSON<T>(key: string, ttlMs: number): T | null {
  const entry = readJSON<CacheEntry<T>>(key);
  if (!entry) return null;
  if (Date.now() - entry.cachedAt > ttlMs) return null;
  return entry.data;
}

export function setCachedJSON<T>(key: string, data: T): void {
  writeJSON(key, { data, cachedAt: Date.now() } satisfies CacheEntry<T>);
}

export const SAVED_APODS_STORAGE_KEY = SAVED_KEY;
