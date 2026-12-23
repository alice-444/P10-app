"use client";

import { useMemo } from "react";
import { useQuery } from "@apollo/client/react";
import { GET_ALL_LEAGUES, GetAllLeaguesResponse } from "@/lib/graphql/leagues";
import type { League } from "@/lib/types/leagues";
import Header from "@/components/Leagues/Header";
import ReadyToRace from "@/components/Leagues/ReadyToRace";
import LeagueSection from "@/components/Leagues/LeagueSection";
import { useRouter } from "next/navigation";
import LoadingScreen from "@/components/common/LoadingScreen";

export default function Leagues() {
  const router = useRouter();

  // Requête GraphQL avec Apollo Client
  const { data, loading, error, refetch } = useQuery<GetAllLeaguesResponse>(GET_ALL_LEAGUES, {
    errorPolicy: "all",
    notifyOnNetworkStatusChange: true,
  });

  // Transformation des données GraphQL vers le format League
  const leagues: League[] = useMemo(
    () =>
      (data?.getAllLeagues ?? []).map((league, index) => ({
        id: league.id,
        name: league.name,
        members: league.members.length,
        points: 0, // À ajuster selon vos besoins
        position: index + 1, // Position basée sur l'ordre
        type: league.private ? "private" : "public",
        onClick: () => router.push(`/leagues/viewLeague/${encodeURIComponent(league.id)}`),
      })),
    [data, router]
  );

  const publicLeagues = leagues.filter((l) => l.type === "public");
  const privateLeagues = leagues.filter((l) => l.type === "private");

  if (loading) {
    return <LoadingScreen message="Loading leagues..." />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 relative overflow-hidden py-14 lg:py-16 sm:py-18">
        <main className="relative z-10 max-w-7xl mx-auto px-4 py-12">
          <div className="text-center">
            <div className="text-red-500 mb-4">
              <p className="text-lg font-semibold">Erreur lors du chargement</p>
              <p className="text-sm">{error.message}</p>
            </div>
            <button
              onClick={() => refetch()}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
            >
              Réessayer
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 relative overflow-hidden py-14 lg:py-16 sm:py-18">
      <main className="relative z-10 max-w-7xl mx-auto px-4 py-12">
        <Header />

        <div className="space-y-20 pb-12">
          <LeagueSection title="Public Leagues" leagues={publicLeagues} isPublic={true} />
          <LeagueSection title="Private Leagues" leagues={privateLeagues} isPublic={false} />
        </div>

        <ReadyToRace />
      </main>
    </div>
  );
}
