import { DriverStats } from "./drivers";

export interface Vote {
  driverId: string;
  timestamp: number;
}

/** Statistiques numériques sur lesquelles on peut trier. */
export type DriverSortKey = Exclude<keyof DriverStats["stats"], "previousRaces">;

export interface FilterOptions {
  search: string;
  sortBy: DriverSortKey;
  sortOrder: "asc" | "desc";
  teamFilter: string;
  minPoints: number;
  maxPoints: number;
}

export interface DriverComparisonProps {
  drivers: DriverStats[];
  onClose: () => void;
}

export interface DriverStatsChartProps {
  driver: DriverStats;
} 

export interface VoteTabsProps {
  activeTab: "Info" | "Vote";
  onTabChange: (tab: "Info" | "Vote") => void;
}

export interface TopVotedDriver {
  driverId: string;
  votes: number;
}

export interface VoteStatsProps {
  totalVotes: number;
  topVotedDrivers: TopVotedDriver[];
  totalParticipants: number;
  drivers: DriverStats[];
}

export interface VotingSectionProps {
  userVote: Vote | null;
  confirmedVote: string | null;
  handleConfirmVote: () => void;
  handleCancelVote: () => void;
  handleVote: (driverId: string) => void;
  selectedDriver: string | null;
  paginatedDrivers: DriverStats[];
  comparisonDrivers: string[];
  handleComparisonSelect: (driverId: string) => void;
  handleOpenComparison: () => void;
  timeLeft: number;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onFilterChange: (filters: FilterOptions) => void;
  resetFilters: () => void;
  teams: string[];
}

export interface RaceInfoData {
  grandPrix: string;
  country: string;
  circuit: string;
  location: string;
  date: string;
  startTime: string;
  weather?: string;
  temperature?: string;
  humidity?: string;
}
