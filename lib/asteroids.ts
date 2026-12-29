import type { Asteroid } from "@/types";

export const ASTEROIDS: Asteroid[] = [
  {
    slug: "vesta",
    name: "Vesta",
    radiusKm: 263,
    distanceAU: 2.36,
    orbitYears: 3.63,
    discoveredYear: 1807,
    color: "#b8ab96",
    fact: "The brightest asteroid in the sky, occasionally visible to the naked eye. NASA's Dawn spacecraft orbited it in 2011–2012.",
  },
  {
    slug: "pallas",
    name: "Pallas",
    radiusKm: 256,
    distanceAU: 2.77,
    orbitYears: 4.62,
    discoveredYear: 1802,
    color: "#9c9388",
    fact: "Tilted on a steep 34° orbit unlike most belt asteroids — a sign of a violent collisional past.",
  },
  {
    slug: "hygiea",
    name: "Hygiea",
    radiusKm: 217,
    distanceAU: 3.14,
    orbitYears: 5.56,
    discoveredYear: 1849,
    color: "#8f8984",
    fact: "Nearly spherical and sometimes proposed as a fifth dwarf planet, though it isn't officially classified as one.",
  },
  {
    slug: "psyche",
    name: "Psyche",
    radiusKm: 113,
    distanceAU: 2.92,
    orbitYears: 5.0,
    discoveredYear: 1852,
    color: "#a39a91",
    fact: "Unusually metal-rich, possibly the exposed core of an early protoplanet. NASA's Psyche spacecraft, launched in 2023, is en route to study it up close.",
  },
];
