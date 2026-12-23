import { VoteStats } from "@/components/vote/VoteStats";
import { RaceInfo } from "./RaceInfo";
import { VoteRules } from "@/components/vote/VoteRules";
import { DriverStats } from "@/lib/types/drivers";
import { RaceInfoData, TopVotedDriver } from "@/lib/types/vote";

interface InfoSectionProps {
  drivers: DriverStats[];
  raceInfo: RaceInfoData;
  totalVotes: number;
  totalParticipants: number;
  topVotedDrivers: TopVotedDriver[];
}

export const InfoSection = ({
  drivers,
  raceInfo,
  totalVotes,
  totalParticipants,
  topVotedDrivers,
}: InfoSectionProps) => {
  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <VoteStats
          totalVotes={totalVotes}
          totalParticipants={totalParticipants}
          topVotedDrivers={topVotedDrivers}
          drivers={drivers}
        />

        <RaceInfo raceInfo={raceInfo} />
      </div>

      <VoteRules />
    </div>
  );
};
