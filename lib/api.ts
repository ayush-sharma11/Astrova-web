import type { APOD, ISSPosition, LaunchEvent, NewsArticle } from "@/types";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function getJSON<T>(url: string): Promise<T> {
  const res = await fetch(url);
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(body?.error ?? "Something went wrong.", res.status);
  }
  return body as T;
}

export function fetchApod(date: string): Promise<APOD> {
  return getJSON<APOD>(`/api/apod?date=${date}`);
}

/** Falls back to NASA's separate, keyless Image Library when APOD itself is down. */
export function fetchSpaceImageFallback(seed: string): Promise<Omit<APOD, "media_type">> {
  return getJSON<Omit<APOD, "media_type">>(`/api/space-image?seed=${seed}`);
}

export function fetchIssPosition(): Promise<ISSPosition> {
  return getJSON<ISSPosition>("/api/iss");
}

export function fetchIssTle(): Promise<{ line1: string; line2: string }> {
  return getJSON<{ line1: string; line2: string }>("/api/iss/tle");
}

export function fetchGeocode(lat: number, lon: number): Promise<{ location: string }> {
  return getJSON<{ location: string }>(`/api/geocode?lat=${lat}&lon=${lon}`);
}

export function fetchNews(): Promise<NewsArticle[]> {
  return getJSON<NewsArticle[]>("/api/news");
}

export function fetchLaunches(): Promise<LaunchEvent[]> {
  return getJSON<LaunchEvent[]>("/api/launches");
}

export function fetchSatelliteTle(id: string): Promise<{ line1: string; line2: string }> {
  return getJSON<{ line1: string; line2: string }>(`/api/satellites/tle?id=${id}`);
}
