import { useMemo } from "react";
import { useQuery } from "@apollo/client/react";
import { GET_NEXT_RACE, NextRaceResponse } from "@/lib/graphql/f1";

export type NextRace = {
  name?: string;
  date?: string;
  time?: string;
  circuit?: {
    name: string;
    location: {
      locality: string;
      country: string;
    };
  };
};

export function useNextRace() {
  const { data, loading, error } = useQuery<NextRaceResponse>(GET_NEXT_RACE);
  const race = data?.nextRace;

  const nextRace: NextRace = useMemo(
    () =>
      race
        ? {
            name: race.name,
            date: race.date,
            time: race.time ?? undefined,
            circuit: {
              name: race.circuitName,
              location: { locality: race.locality, country: race.country },
            },
          }
        : {},
    [race]
  );

  return {
    nextRace,
    loading,
    error: error?.message ?? null,
    // Réponse reçue sans course à venir : saison finie, calendrier pas encore publié
    seasonOver: data?.nextRace === null,
  };
}
