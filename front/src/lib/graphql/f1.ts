import { gql } from "@apollo/client";
import { DriverStats } from "@/lib/types/drivers";

// Le front ne contacte aucune API F1 : tout vient de notre back.

export interface Race {
  id: string;
  season: string;
  round: number;
  name: string;
  date: string;
  time: string | null;
  circuitName: string;
  country: string;
  locality: string;
}

const RACE_FIELDS = gql`
  fragment RaceFields on Race {
    id
    season
    round
    name
    date
    time
    circuitName
    country
    locality
  }
`;

export const GET_RACES = gql`
  ${RACE_FIELDS}
  query Races {
    races {
      ...RaceFields
    }
  }
`;

export const GET_NEXT_RACE = gql`
  ${RACE_FIELDS}
  query NextRace {
    nextRace {
      ...RaceFields
    }
  }
`;

export const GET_DRIVERS = gql`
  query Drivers {
    drivers {
      driverId
      name
      team
      stats {
        previousRaces
        averagePosition
        teamPerformance
        points
        wins
        podiums
        fastestLaps
      }
    }
  }
`;

export interface RacesResponse {
  races: Race[];
}

export interface NextRaceResponse {
  nextRace: Race | null;
}

export interface DriversResponse {
  drivers: DriverStats[];
}

export interface RaceResult {
  position: number;
  number: number | null;
  driver: string;
  team: string;
  points: number;
  isDNF: boolean;
}

export const GET_RACE_RESULTS = gql`
  query RaceResults($raceId: String!) {
    raceResults(raceId: $raceId) {
      position
      number
      driver
      team
      points
      isDNF
    }
  }
`;

export interface RaceResultsResponse {
  raceResults: RaceResult[];
}
