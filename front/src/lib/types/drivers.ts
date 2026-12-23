export interface DriverStats {
  driverId: string;
  name: string;
  team: string;
  stats: {
    previousRaces: number[];
    averagePosition: number;
    teamPerformance: number;
    points: number;
    wins: number;
    podiums: number;
    fastestLaps: number;
  };
}

export interface DriverVoteCardProps {
  driver: DriverStats;
  selectedDriver: string | null;
  handleVote: (driverId: string) => void;
  handleCancelVote: () => void;
  timeLeft: number;
  isInComparison: boolean;
  onComparisonSelect: (driverId: string) => void;
}
