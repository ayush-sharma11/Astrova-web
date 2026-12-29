export interface APOD {
  title: string;
  explanation: string;
  url: string;
  hdurl?: string;
  date: string;
  media_type: "image" | "video";
  copyright?: string;
}

export interface SavedAPOD extends APOD {
  savedAt: number;
}

export interface CacheEntry<T> {
  data: T;
  cachedAt: number;
}

export interface ISSPosition {
  latitude: number;
  longitude: number;
  altitude: number;
  velocity: number;
  visibility: "daylight" | "eclipsed";
  footprint: number;
  solar_lat: number;
  solar_lon: number;
  timestamp: number;
}

export interface NewsArticle {
  id: number;
  title: string;
  url: string;
  image_url: string;
  news_site: string;
  summary: string;
  published_at: string;
}

export interface FeaturedLocation {
  slug: string;
  name: string;
  region: string;
  category: "spaceflight" | "landmark";
  lat: number;
  lon: number;
  description: string;
}

export interface Planet {
  slug: string;
  name: string;
  order: number;
  radiusKm: number;
  massEarths: number;
  gravity: number;
  avgTempK: number;
  moonCount: number;
  notableMoons: string[];
  orbitDays: number;
  rotationHours: number;
  distanceFromSunMkm: number;
  color: string;
  description: string;
  funFact: string;
  /** Only set for dwarf planets, shown as an extra data row when present. */
  discoveredYear?: number;
}

export interface Moon {
  slug: string;
  name: string;
  parentSlug: string;
  parentName: string;
  radiusKm: number;
  orbitDays: number;
  discoveredYear: number;
  color: string;
  fact: string;
}

export interface Asteroid {
  slug: string;
  name: string;
  radiusKm: number;
  distanceAU: number;
  orbitYears: number;
  discoveredYear: number;
  color: string;
  fact: string;
}

export interface Comet {
  slug: string;
  name: string;
  category: "Comet" | "Kuiper Belt Object";
  radiusKm: number;
  distanceAU: number;
  distanceLabel: string;
  orbitYears: number;
  discoveredYear: number;
  color: string;
  fact: string;
}

export interface LaunchEvent {
  id: string;
  name: string;
  net: string;
  statusName: string;
  provider: string;
  rocketName: string;
  padName: string;
  locationName: string;
  missionDescription: string | null;
  image: string | null;
}

export interface Mission {
  year: number;
  name: string;
  targetSlug: string;
  targetName: string;
  color: string;
  note: string;
}
