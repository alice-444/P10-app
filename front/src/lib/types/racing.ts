
export interface Track {
  id: string;
  name: string;
  country: string;
  city: string;
  length: number;
  numberOfLaps: number;
  recordLap: string;
  recordHolder: string;
  firstGrandPrix: number;
  lapRecord: string;
  circuitLength: string;
  raceDistance: string;
  imageUrl: string;
}

export interface ErgastDriver {
  name: string;
  number: string;
  nationality: string;
}

export interface ErgastResult {
  position: string;
  driver: ErgastDriver;
  constructor: string;
  grid: string;
  status: string;
  points: string;
  time?: string;
  fastestLap?: {
    time: string;
    rank: string;
  };
}

export interface ErgastCircuitInfo {
  name: string;
  location: {
    locality: string;
    country: string;
  };
  length: string;
  numberOfLaps: string;
  lapRecord: {
    time: string;
    driver: string;
    year: string;
  };
}

export interface ErgastData {
  round: string;
  raceName: string;
  date: string;
  circuit: ErgastCircuitInfo;
  results?: ErgastResult[];
}

export interface GrandPrix {
  id: string;
  date: string;
  time: string;
  season: string;
  track: Track;
  status: string;
  type: string;
  ranking?: GrandPrixRanking[];
  ergastData?: ErgastData;
}

export interface GrandPrixRanking {
  id: string;
  position: number;
  isDNF: boolean;
  pilot: {
    id: string;
    name: string;
    acronym: string;
  };
  time?: string;
  laps?: number;
}

export interface Driver {
  id: string;
  name: string;
  team: string;
  number: number;
  points: number;
  position: number;
  country: string;
  fastestLap: string;
  grid: number;
  status: "Finished" | "DNF";
  laps: number;
  time: string;
  gap: string;
  bestLap: number;
  teamColor: string;
  previousPosition: number;
  positionChange: number;
  car: string;
  raceResults?: Record<number, RaceResult>;
}

export interface Position {
  driverId: string;
  position: number;
  points: number;
}

export interface Race {
  id: number;
  name: string;
  country: string;
  date: string;
  circuit: string;
  laps?: number;
  length?: string;
  lapRecord?: string;
  recordHolder?: string;
  recordYear?: string;
  season: string;
  ergastData?: ErgastRaceData;
}

export interface RaceResult {
  driverId: string;
  position: number;
  points: number;
  grid: number;
  status: string;
  fastestLap: boolean;
  fastestLapTime?: string;
  fastestLapRank?: number;
  fastestLapPoints?: number;
  totalPoints: number;
}

export interface RacingCardProps {
  grandPrix: GrandPrix;
  isPast: boolean;
}

export interface RacingListProps {
  grandPrixList: GrandPrix[];
  isPast: boolean;
}

export interface RacingTabsProps {
  activeTab: "upcoming" | "past";
  onTabChange: (tab: "upcoming" | "past") => void;
}

export interface RaceInfoProps {
  race: Race;
}

export interface ErgastLocation {
  lat: string;
  long: string;
  locality: string;
  country: string;
}

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
}

export interface SeasonFilterProps {
  seasons: string[];
  selected: string;
  onChange: (value: string) => void;
}

export const RACE_POINTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
export const SPRINT_POINTS = [8, 7, 6, 5, 4, 3, 2, 1];
export const FASTEST_LAP_POINTS = 1;

export interface ErgastRaceData {
  round: string;
  raceName: string;
  circuitId: string;
  circuitUrl: string;
  location: ErgastLocation;
}
