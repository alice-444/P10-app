"use client";

import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import Filters from "@/components/Results/Filters";
import RaceInfo from "@/components/Results/RaceInfo";
import ResultsTable from "@/components/Results/ResultsTable";
import NoRacesMessage from "@/components/Results/NoRacesMessage";
import LoadingScreen from "@/components/common/LoadingScreen";
import {
  GET_RACES,
  GET_RACE_RESULTS,
  RacesResponse,
  RaceResultsResponse,
} from "@/lib/graphql/f1";
import { formatDate, getRaceStart } from "@/lib/utils/dateAndTime";

const Results = () => {
  const [season, setSeason] = useState("");
  const [date, setDate] = useState("");
  const [raceId, setRaceId] = useState("");
  // Figé au premier affichage : sert à distinguer les courses déjà parties
  const [now] = useState(() => Date.now());

  const { data, loading, error } = useQuery<RacesResponse>(GET_RACES);

  const races = data?.races ?? [];
  const pastRaces = races.filter((race) => {
    const start = getRaceStart(race.date, race.time ?? undefined);
    return start && start.getTime() < now;
  });

  // Sans choix de l'utilisateur : la dernière course courue
  const seasons = [...new Set(races.map((race) => race.season))].sort().reverse();
  const selectedSeason = season || pastRaces.at(-1)?.season || seasons[0] || "";
  const seasonRaces = pastRaces.filter((race) => race.season === selectedSeason);
  const uniqueDates = seasonRaces.map((race) => formatDate(race.date));
  const filteredRaces = date
    ? seasonRaces.filter((race) => formatDate(race.date) === date)
    : seasonRaces;
  const selectedRace =
    filteredRaces.find((race) => race.id === raceId) ?? filteredRaces.at(-1);

  const results = useQuery<RaceResultsResponse>(GET_RACE_RESULTS, {
    variables: { raceId: selectedRace?.id },
    skip: !selectedRace,
  });

  if (loading) {
    return <LoadingScreen message="Loading results..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-red-700 mb-8">Race Results</h1>

        {error || results.error ? (
          <p className="text-center text-lg text-gray-700">
            Results are unavailable for the moment. Please try again later.
          </p>
        ) : (
          <>
            <Filters
              seasons={seasons}
              selectedSeason={selectedSeason}
              selectedRace={selectedRace?.id ?? ""}
              filteredRaces={filteredRaces}
              uniqueDates={uniqueDates}
              selectedDate={date}
              onSeasonChange={(value) => {
                setSeason(value);
                setDate("");
              }}
              onRaceChange={setRaceId}
              onDateChange={setDate}
            />

            {!selectedRace ? (
              <NoRacesMessage season={selectedSeason} />
            ) : (
              <>
                <RaceInfo race={selectedRace} />
                {results.loading ? (
                  <div className="flex items-center justify-center p-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
                  </div>
                ) : results.data?.raceResults.length ? (
                  <ResultsTable results={results.data.raceResults} />
                ) : (
                  <p className="text-center text-lg text-gray-700">
                    Results for this race are not published yet.
                  </p>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Results;
