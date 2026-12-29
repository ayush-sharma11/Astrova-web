import type { Mission } from "@/types";

export const MISSIONS: Mission[] = [
  { year: 1957, name: "Sputnik 1", targetSlug: "earth", targetName: "Earth", color: "#2f6fb5", note: "The first artificial satellite ever launched." },
  { year: 1961, name: "Vostok 1", targetSlug: "earth", targetName: "Earth", color: "#2f6fb5", note: "Yuri Gagarin becomes the first human in space." },
  { year: 1962, name: "Mariner 2", targetSlug: "venus", targetName: "Venus", color: "#e0c38c", note: "First successful flyby of another planet." },
  { year: 1965, name: "Mariner 4", targetSlug: "mars", targetName: "Mars", color: "#c1440e", note: "First flyby of Mars and first close-up photos of another planet." },
  { year: 1969, name: "Apollo 11", targetSlug: "earth", targetName: "Moon", color: "#2f6fb5", note: "First crewed landing on another world." },
  { year: 1970, name: "Venera 7", targetSlug: "venus", targetName: "Venus", color: "#e0c38c", note: "First successful landing on another planet." },
  { year: 1973, name: "Pioneer 10", targetSlug: "jupiter", targetName: "Jupiter", color: "#d8ca9d", note: "First spacecraft to fly past Jupiter." },
  { year: 1974, name: "Mariner 10", targetSlug: "mercury", targetName: "Mercury", color: "#9c9c9c", note: "First (and for 33 years, only) flyby of Mercury." },
  { year: 1976, name: "Viking 1", targetSlug: "mars", targetName: "Mars", color: "#c1440e", note: "First successful Mars landing with a working surface mission." },
  { year: 1979, name: "Pioneer 11", targetSlug: "saturn", targetName: "Saturn", color: "#e3c16f", note: "First spacecraft to fly past Saturn." },
  { year: 1986, name: "Voyager 2", targetSlug: "uranus", targetName: "Uranus", color: "#a3dde6", note: "The only spacecraft ever to visit Uranus." },
  { year: 1989, name: "Voyager 2", targetSlug: "neptune", targetName: "Neptune", color: "#4062c8", note: "The only spacecraft ever to visit Neptune." },
  { year: 1990, name: "Magellan", targetSlug: "venus", targetName: "Venus", color: "#e0c38c", note: "Radar-mapped nearly the entire surface of Venus through its clouds." },
  { year: 1995, name: "Galileo", targetSlug: "jupiter", targetName: "Jupiter", color: "#d8ca9d", note: "First orbiter at Jupiter; dropped a probe into its atmosphere." },
  { year: 2004, name: "Cassini–Huygens", targetSlug: "saturn", targetName: "Saturn", color: "#e3c16f", note: "First Saturn orbiter; Huygens became the first probe to land in the outer solar system, on Titan, in 2005." },
  { year: 2011, name: "MESSENGER", targetSlug: "mercury", targetName: "Mercury", color: "#9c9c9c", note: "First spacecraft to orbit Mercury." },
  { year: 2015, name: "New Horizons", targetSlug: "pluto", targetName: "Pluto", color: "#c9b29b", note: "First (and only) flyby of Pluto, revealing it in detail for the first time." },
  { year: 2016, name: "Juno", targetSlug: "jupiter", targetName: "Jupiter", color: "#d8ca9d", note: "Current orbiter studying Jupiter's interior, poles, and auroras." },
  { year: 2021, name: "Perseverance", targetSlug: "mars", targetName: "Mars", color: "#c1440e", note: "Most advanced Mars rover yet, searching for signs of ancient life." },
];
