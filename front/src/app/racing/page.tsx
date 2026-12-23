"use client";

import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { RacingTabs } from "@/components/Racings/RacingTabs";
import { RacingList } from "@/components/Racings/RacingList";
import { Pagination } from "@/components/Racings/Pagination";
import { SearchInput } from "@/components/Racings/SearchInput";
import { SeasonFilter } from "@/components/Racings/SeasonFilter";
import { GET_RACES, Race, RacesResponse } from "@/lib/graphql/f1";
import { GrandPrix } from "@/lib/types/racing";
import LoadingScreen from "@/components/common/LoadingScreen";

const ITEMS_PER_PAGE = 12;

const toGrandPrix = (race: Race): GrandPrix => ({
  id: race.id,
  date: race.date,
  time: race.time ?? "TBD",
  season: race.season,
  track: {
    id: race.id,
    name: race.circuitName,
    country: race.country,
    city: race.locality,
    length: 0,
    numberOfLaps: 0,
    recordLap: "",
    recordHolder: "",
    firstGrandPrix: 0,
    lapRecord: "",
    circuitLength: "",
    raceDistance: "",
    imageUrl: "",
  },
  status: "Scheduled",
  type: "Race",
});

export default function Racing() {
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [season, setSeason] = useState("");
  const { data, loading, error } = useQuery<RacesResponse>(GET_RACES);

  const today = new Date().toISOString().slice(0, 10);
  const grandPrixList = (data?.races ?? [])
    .filter((race) =>
      tab === "upcoming" ? race.date >= today : race.date < today
    )
    .map(toGrandPrix);
  // Les courses passées s'affichent de la plus récente à la plus ancienne
  if (tab === "past") grandPrixList.reverse();

  const allPastSeasons = Array.from(
    new Set(
      grandPrixList.map((gp) => gp.season)
    )
  )
    .sort()
    .reverse();

  const searchFiltered = grandPrixList.filter((gp) => {
    const target =
      `${gp.track.country} ${gp.track.name}`.toLowerCase();
    return target.includes(search.toLowerCase());
  });

  const filteredRaces = season
    ? searchFiltered.filter((gp) => gp.season === season)
    : searchFiltered;

  const totalPages = Math.ceil(filteredRaces.length / ITEMS_PER_PAGE);
  const paginatedRaces = filteredRaces.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleTabChange = (newTab: "upcoming" | "past") => {
    setTab(newTab);
    setCurrentPage(1);
    setSearch("");
    setSeason("");
  };

  if (loading) {
    return <LoadingScreen message="Loading races..." />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-red-600">Failed to fetch racing data</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 relative overflow-hidden py-18 lg:py-18 sm:py-18">
      <main className="relative z-10 max-w-7xl mx-auto px-4 py-12 space-y-8">
        <div>
          <h1 className="text-4xl md:text-5xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-red-800">
            RACING
          </h1>
          <div className="h-1 w-24 bg-gradient-to-r from-red-600 to-red-800 mt-2 rounded-full" />
        </div>

        <RacingTabs activeTab={tab} onTabChange={handleTabChange} />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 flex-wrap">
          <div className="w-full flex justify-center">
            <div className="w-[90%] max-w-sm">
              <SearchInput value={search} onChange={setSearch} />
            </div>
          </div>

          {tab === "past" && (
            <div className="w-auto sm:w-auto">
              <SeasonFilter
                seasons={allPastSeasons}
                selected={season}
                onChange={setSeason}
              />
            </div>
          )}
        </div>

        {tab === "upcoming" && grandPrixList.length === 0 && (
          <p className="text-center text-lg text-gray-600">
            Season finished. The next calendar is coming soon.
          </p>
        )}

        <RacingList grandPrixList={paginatedRaces} isPast={tab === "past"} />

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </main>
    </div>
  );
}
