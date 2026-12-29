export interface NotableSatellite {
  /** NORAD catalog number. */
  id: string;
  name: string;
  shortName: string;
  color: number;
}

export const NOTABLE_SATELLITES: NotableSatellite[] = [
  { id: "20580", name: "Hubble Space Telescope", shortName: "Hubble", color: 0x4fc3f7 },
  { id: "48274", name: "Tiangong Space Station", shortName: "Tiangong", color: 0xff4d6a },
];
