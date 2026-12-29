import type { Planet } from "@/types";

export const PLANETS: Planet[] = [
  {
    slug: "mercury",
    name: "Mercury",
    order: 1,
    radiusKm: 2439.7,
    massEarths: 0.055,
    gravity: 3.7,
    avgTempK: 340,
    moonCount: 0,
    notableMoons: [],
    orbitDays: 88,
    rotationHours: 1407.6,
    distanceFromSunMkm: 57.9,
    color: "#9c9c9c",
    description:
      "The smallest and innermost planet, a cratered rock with almost no atmosphere and the widest temperature swings of any planet.",
    funFact: "A year on Mercury is just 88 Earth days, but one day-night cycle lasts about 176 Earth days.",
  },
  {
    slug: "venus",
    name: "Venus",
    order: 2,
    radiusKm: 6051.8,
    massEarths: 0.815,
    gravity: 8.87,
    avgTempK: 737,
    moonCount: 0,
    notableMoons: [],
    orbitDays: 224.7,
    rotationHours: -5832.5,
    distanceFromSunMkm: 108.2,
    color: "#e0c38c",
    description:
      "A scorched, cloud-wrapped world with a crushing carbon dioxide atmosphere and a runaway greenhouse effect that makes it the hottest planet.",
    funFact: "Venus spins backwards and so slowly that its day is longer than its year.",
  },
  {
    slug: "earth",
    name: "Earth",
    order: 3,
    radiusKm: 6371,
    massEarths: 1,
    gravity: 9.81,
    avgTempK: 288,
    moonCount: 1,
    notableMoons: ["Moon"],
    orbitDays: 365.25,
    rotationHours: 23.93,
    distanceFromSunMkm: 149.6,
    color: "#2f6fb5",
    description:
      "Our home — the only known planet with liquid water oceans, a breathable atmosphere, and life.",
    funFact: "Earth is the only planet not named after a Greek or Roman god.",
  },
  {
    slug: "mars",
    name: "Mars",
    order: 4,
    radiusKm: 3389.5,
    massEarths: 0.107,
    gravity: 3.71,
    avgTempK: 210,
    moonCount: 2,
    notableMoons: ["Phobos", "Deimos"],
    orbitDays: 687,
    rotationHours: 24.62,
    distanceFromSunMkm: 227.9,
    color: "#c1440e",
    description:
      "The Red Planet, a cold desert world with the largest volcano and canyon in the solar system, and the main target for future human exploration.",
    funFact: "Mars has seasons similar to Earth's because its axial tilt is nearly the same.",
  },
  {
    slug: "jupiter",
    name: "Jupiter",
    order: 5,
    radiusKm: 69911,
    massEarths: 317.8,
    gravity: 24.79,
    avgTempK: 165,
    moonCount: 95,
    notableMoons: [
      "Io", "Europa", "Ganymede", "Callisto",
      "Amalthea", "Himalia", "Elara", "Pasiphae",
      "Sinope", "Carme", "Ananke", "Thebe", "Adrastea", "Metis",
    ],
    orbitDays: 4333,
    rotationHours: 9.93,
    distanceFromSunMkm: 778.5,
    color: "#d8ca9d",
    description:
      "The largest planet, a gas giant with a Great Red Spot storm bigger than Earth and a powerful magnetic field.",
    funFact: "Jupiter's Great Red Spot is a storm that has raged for at least 350 years.",
  },
  {
    slug: "saturn",
    name: "Saturn",
    order: 6,
    radiusKm: 58232,
    massEarths: 95.2,
    gravity: 10.44,
    avgTempK: 134,
    moonCount: 146,
    notableMoons: [
      "Titan", "Enceladus", "Mimas", "Iapetus",
      "Rhea", "Dione", "Tethys", "Hyperion",
      "Phoebe", "Janus", "Epimetheus", "Helene", "Atlas", "Prometheus", "Pandora", "Pan",
    ],
    orbitDays: 10759,
    rotationHours: 10.7,
    distanceFromSunMkm: 1434,
    color: "#e3c16f",
    description:
      "Famous for its spectacular ring system made of ice and rock, Saturn is a low-density gas giant light enough to float in water.",
    funFact: "Saturn's rings are mostly made of water ice and are only about 10 meters thick in places.",
  },
  {
    slug: "uranus",
    name: "Uranus",
    order: 7,
    radiusKm: 25362,
    massEarths: 14.5,
    gravity: 8.69,
    avgTempK: 76,
    moonCount: 28,
    notableMoons: [
      "Titania", "Oberon", "Miranda", "Ariel", "Umbriel",
      "Puck", "Portia", "Juliet", "Cressida", "Belinda", "Rosalind", "Cordelia", "Ophelia", "Bianca", "Desdemona",
    ],
    orbitDays: 30687,
    rotationHours: -17.24,
    distanceFromSunMkm: 2871,
    color: "#a3dde6",
    description:
      "An ice giant tipped on its side, Uranus rotates almost parallel to its orbital plane, giving it extreme seasons that last decades.",
    funFact: "Uranus is tilted about 98 degrees, so it essentially rolls around the Sun on its side.",
  },
  {
    slug: "neptune",
    name: "Neptune",
    order: 8,
    radiusKm: 24622,
    massEarths: 17.1,
    gravity: 11.15,
    avgTempK: 72,
    moonCount: 16,
    notableMoons: ["Triton", "Nereid", "Proteus", "Larissa", "Galatea", "Despina", "Thalassa", "Naiad"],
    orbitDays: 60190,
    rotationHours: 16.11,
    distanceFromSunMkm: 4495,
    color: "#4062c8",
    description:
      "The most distant planet, a deep blue ice giant with the fastest winds in the solar system, reaching over 2,000 km/h.",
    funFact: "Neptune has only completed one full orbit of the Sun since its discovery in 1846.",
  },
];

export function getPlanet(slug: string): Planet | undefined {
  return PLANETS.find((p) => p.slug === slug);
}

export function formatOrbitPeriod(orbitDays: number): string {
  if (orbitDays >= 365) return `${(orbitDays / 365.25).toFixed(1)} years`;
  return `${Math.round(orbitDays)} days`;
}

export function formatRotationPeriod(rotationHours: number): string {
  const abs = Math.abs(rotationHours);
  const retrograde = rotationHours < 0;
  const text = abs >= 48 ? `${(abs / 24).toFixed(1)} days` : `${abs.toFixed(1)} hours`;
  return retrograde ? `${text} (retrograde)` : text;
}
