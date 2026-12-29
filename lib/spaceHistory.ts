export interface SpaceHistoryEvent {
  /** "MM-DD", UTC. */
  monthDay: string;
  year: number;
  title: string;
  description: string;
}

// Curated, not exhaustive: one or two of the most significant events per
// date, spread across the calendar so most days have a real match.
export const SPACE_HISTORY: SpaceHistoryEvent[] = [
  { monthDay: "01-28", year: 1986, title: "Challenger disaster", description: "Space Shuttle Challenger broke apart 73 seconds after launch, killing all seven crew members." },
  { monthDay: "01-31", year: 1958, title: "Explorer 1 launches", description: "The first US satellite reached orbit, discovering the Van Allen radiation belts." },
  { monthDay: "02-01", year: 2003, title: "Columbia disaster", description: "Space Shuttle Columbia disintegrated on re-entry, killing all seven crew members." },
  { monthDay: "02-18", year: 2021, title: "Perseverance lands on Mars", description: "NASA's Perseverance rover touched down in Jezero Crater to search for signs of ancient life." },
  { monthDay: "02-20", year: 1962, title: "John Glenn orbits Earth", description: "Glenn became the first American to orbit the Earth, aboard Friendship 7." },
  { monthDay: "03-18", year: 1965, title: "First spacewalk", description: "Alexei Leonov became the first person to walk in space, during Voskhod 2." },
  { monthDay: "04-12", year: 1961, title: "First human in space", description: "Yuri Gagarin orbited the Earth aboard Vostok 1, becoming the first human in space." },
  { monthDay: "04-12", year: 1981, title: "First Space Shuttle launch", description: "Columbia launched on STS-1, the first flight of NASA's Space Shuttle program." },
  { monthDay: "04-24", year: 1990, title: "Hubble Space Telescope launches", description: "Deployed from Space Shuttle Discovery, Hubble went on to reshape modern astronomy." },
  { monthDay: "05-05", year: 1961, title: "First American in space", description: "Alan Shepard flew a 15-minute suborbital flight aboard Freedom 7." },
  { monthDay: "05-25", year: 1961, title: "Kennedy's Moon speech", description: "President Kennedy committed the US to landing a man on the Moon before the decade was out." },
  { monthDay: "06-16", year: 1963, title: "First woman in space", description: "Valentina Tereshkova orbited the Earth 48 times aboard Vostok 6." },
  { monthDay: "07-20", year: 1969, title: "Apollo 11 Moon landing", description: "Neil Armstrong and Buzz Aldrin became the first humans to walk on the Moon." },
  { monthDay: "08-20", year: 1977, title: "Voyager 2 launches", description: "Voyager 2 began its grand tour of the outer planets, later becoming the only probe to visit all four giant planets." },
  { monthDay: "09-05", year: 1977, title: "Voyager 1 launches", description: "Voyager 1 launched two weeks after its twin, and is now the most distant human-made object from Earth." },
  { monthDay: "09-29", year: 1988, title: "Shuttle returns to flight", description: "Discovery's STS-26 launch resumed Shuttle flights after the Challenger disaster." },
  { monthDay: "10-04", year: 1957, title: "Sputnik 1 launches", description: "The Soviet Union's Sputnik 1 became the first artificial satellite, opening the Space Age." },
  { monthDay: "11-16", year: 2022, title: "Artemis I launches", description: "NASA's uncrewed Artemis I sent an Orion capsule around the Moon, testing systems for a crewed return." },
  { monthDay: "11-20", year: 1998, title: "Zarya launches", description: "The first module of the International Space Station reached orbit, beginning over two decades of continuous assembly." },
  { monthDay: "12-14", year: 1972, title: "Last Moon landing", description: "Apollo 17's Eugene Cernan became the last person to walk on the Moon, to date." },
  { monthDay: "12-21", year: 1968, title: "Apollo 8 launches", description: "The first crewed mission to orbit the Moon, and the source of the iconic \"Earthrise\" photograph." },
  { monthDay: "12-25", year: 2021, title: "James Webb Space Telescope launches", description: "The largest and most powerful space telescope ever built lifted off from French Guiana." },
];

/** Returns every event matching today's UTC month/day, or an empty array if none are curated for it. */
export function getSpaceHistoryForDate(date: Date = new Date()): SpaceHistoryEvent[] {
  const monthDay = `${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
  return SPACE_HISTORY.filter((e) => e.monthDay === monthDay);
}
