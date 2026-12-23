"use client";

import Link from "next/link";
import toast from "react-hot-toast";
import { Participant } from "@/lib/types/leagues";
import { GiRaceCar } from "react-icons/gi";
import { useState, useEffect, useMemo } from "react";
import { useRouter, useParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "@apollo/client/react";
import { GET_LEAGUE, GetLeagueResponse } from "@/lib/graphql/leagues";
import { formatRemainingTime, getRaceStart } from "@/lib/utils/dateAndTime";
import { Button } from "@/components/ui/button";
import Header from "@/components/Leagues/ViewLeagues/Header";
import Ranking from "@/components/Leagues/ViewLeagues/Ranking";
import UserCard from "@/components/Leagues/ViewLeagues/UserCard";
import AddMember from "@/components/Leagues/ViewLeagues/pop-up/AddMember";
import ExitLeague from "@/components/Leagues/ViewLeagues/pop-up/ExitLeague";
import EditLeagueName from "@/components/Leagues/ViewLeagues/pop-up/EditLeagueName";
import ParticipantsList from "@/components/Leagues/ViewLeagues/ParticipantsList";
import { useNextRace } from "@/lib/hooks/useNextRace";
import LoadingScreen from "@/components/common/LoadingScreen";

const ViewLeague = () => {
  const { user, isLoaded: userLoaded } = useUser();
  const router = useRouter();
  const params = useParams();
  const leagueId = params.id_league as string;
  const { nextRace, loading: nextRaceLoading, error: nextRaceError } = useNextRace();

  // GraphQL query
  const {
    data: leagueData,
    loading: leagueLoading,
    error: leagueError,
  } = useQuery<GetLeagueResponse>(GET_LEAGUE, {
    variables: {
      input: {
        id: leagueId,
      },
    },
    skip: !leagueId,
  });

  const [timeLeft, setTimeLeft] = useState(3600);
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [isExitLeagueModalOpen, setIsExitLeagueModalOpen] = useState(false);
  const [isEditLeagueNameModalOpen, setIsEditLeagueNameModalOpen] =
    useState(false);

  // Compte à rebours jusqu'au départ, mis à jour chaque seconde
  useEffect(() => {
    const start = getRaceStart(nextRace.date, nextRace.time);
    const update = () =>
      setTimeLeft(
        start ? Math.max(0, Math.floor((start.getTime() - Date.now()) / 1000)) : 0
      );
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [nextRace.date, nextRace.time]);

  const participants: Participant[] = useMemo(() => {
    if (!leagueData || !user) return [];
    const userName = user.username || "Racer";
    const members = leagueData.getLeague.members.map((member, index) => {
      // L'utilisateur connecté garde son id Clerk pour être retrouvé plus bas
      const isCurrentUser = member.username === userName;
      return {
        id: isCurrentUser ? user.id : `${index + 1}`,
        name: member.username,
        score: 0, // pas encore de calcul des points
        hasVoted: false,
        avatar: isCurrentUser ? user.imageUrl : "",
      };
    });
    if (!members.some((m) => m.id === user.id)) {
      members.unshift({ id: user.id, name: userName, score: 0, hasVoted: false, avatar: user.imageUrl });
    }
    return members;
  }, [leagueData, user]);

  const handleVote = () => {
    if (leagueId) {
      router.push(`/leagues/viewLeague/${leagueId}/1`);
    } else {
      toast.error("Unable to access vote page");
    }
  };

  const handleAddMembers = () => {
    setIsAddMemberModalOpen(true);
  };

  const handleLeaveLeague = () => {
    setIsExitLeagueModalOpen(true);
  };

  const handleEditLeagueName = () => {
    setIsEditLeagueNameModalOpen(true);
  };

  const handleSaveLeagueName = (newName: string) => {
    toast.success(`League name updated to: ${newName}`);
    setIsEditLeagueNameModalOpen(false);
  };

  // Loading and error states
  if (!userLoaded || leagueLoading || nextRaceLoading) {
    return <LoadingScreen message="Loading league..." />;
  }

  if (leagueError || nextRaceError) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-red-50 flex flex-col items-center justify-center">
        <p className="text-xl font-medium text-red-500">
          Error loading league: {leagueError?.message || nextRaceError}
        </p>
        <p className="mt-2 text-gray-600">Please try again later or contact support if the issue persists.</p>
      </div>
    );
  }

  if (!leagueId) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-red-50 flex flex-col items-center justify-center">
        <p className="text-xl font-medium text-red-500">
          Error: No league ID provided
        </p>
        <p className="mt-2 text-gray-600">Please return to the leagues list and try again.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-red-50 py-28 px-8">
      <Header
        league={{
          name: leagueData?.getLeague?.name || "Racing League",
          type: leagueData?.getLeague?.private ? "private" : "public",
        }}
        timeLeft={timeLeft}
        formatTime={formatRemainingTime}
        handleAddMembers={handleAddMembers}
        handleLeaveLeague={handleLeaveLeague}
        handleEditLeagueName={handleEditLeagueName}
      />

      {nextRace?.name && (
        <div className="flex justify-center items-center mb-6">
          <div className="bg-white/90 border border-red-200 rounded-2xl px-6 py-3 shadow text-center">
            <span className="text-lg font-semibold text-red-700">
              Next race :{" "}
            </span>
            <span className="text-lg font-semibold text-gray-900">
              {nextRace.name}
            </span>
            {nextRace.date && (
              <span className="ml-4 text-gray-600 text-sm">
                ({nextRace.date})
              </span>
            )}
            {timeLeft > 0 && (
              <div className="mt-2 text-sm text-gray-600">
                Time until race: {formatRemainingTime(timeLeft)}
              </div>
            )}
          </div>
        </div>
      )}

      {participants.length === 1 && (
        <div className="bg-red-100 border border-red-300 text-red-700 p-4 rounded-xl text-center text-lg mb-6">
          If no new members join within 48 hours, this league will be deleted.
        </div>
      )}

      {user ? (
        <>
          <UserCard
            participant={participants.find((p) => p.id === user.id)}
            timeLeft={timeLeft}
            rank={
              user
                ? [...participants]
                    .sort((a, b) => b.score - a.score)
                    .findIndex((p) => p.id === user.id) + 1
                : null
            }
            handleVote={handleVote}
          />
          <ParticipantsList participants={participants} currentUser={user.id} />
          <Ranking participants={participants} />
        </>
      ) : (
        <div className="text-center py-20">
          <GiRaceCar className="text-6xl text-red-500 mx-auto mb-6" />
          <Button asChild variant="destructive" size="lg">
            <Link href="/sign-in">Login to Join League(s)</Link>
          </Button>
        </div>
      )}

      {isAddMemberModalOpen && (
        <AddMember
          isOpen={isAddMemberModalOpen}
          onClose={() => setIsAddMemberModalOpen(false)}
          onSendInvitation={() => {
            setIsAddMemberModalOpen(false);
          }}
        />
      )}
      {isExitLeagueModalOpen && (
        <ExitLeague
          isOpen={isExitLeagueModalOpen}
          onClose={() => setIsExitLeagueModalOpen(false)}
          onConfirmExit={() => {
            toast.success(
              `Left ${leagueData?.getLeague?.name || "league"} successfully`
            );
            setIsExitLeagueModalOpen(false);
          }}
        />
      )}

      {isEditLeagueNameModalOpen && (
        <EditLeagueName
          isOpen={isEditLeagueNameModalOpen}
          onClose={() => setIsEditLeagueNameModalOpen(false)}
          onSave={handleSaveLeagueName}
        />
      )}
    </div>
  );
};

export default ViewLeague;
