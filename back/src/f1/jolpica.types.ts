// Seuls les champs que l'API lit ; Jolpica envoie tous les nombres en texte.

export interface JolpicaRace {
  season: string;
  round: string;
  raceName: string;
  date: string;
  time?: string;
  Circuit: {
    circuitId: string;
    circuitName: string;
    Location: { locality: string; country: string };
  };
}

export interface JolpicaResult {
  number: string;
  position: string;
  positionText: string;
  points: string;
  grid: string;
  status: string;
  Driver: {
    driverId: string;
    code?: string;
    givenName: string;
    familyName: string;
  };
  Constructor: { constructorId: string; name: string };
  FastestLap?: { rank?: string };
}

export interface RacesData {
  MRData: { RaceTable: { season: string; Races: JolpicaRace[] } };
}

export interface ResultsData {
  MRData: { RaceTable: { Races: { Results: JolpicaResult[] }[] } };
}

export interface StandingsData {
  MRData: {
    StandingsTable: {
      StandingsLists: {
        DriverStandings: {
          points: string;
          wins: string;
          Driver: { driverId: string };
        }[];
      }[];
    };
  };
}
