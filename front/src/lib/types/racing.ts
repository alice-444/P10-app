import type { Race } from "@/lib/graphql/f1";

export type RacingTab = "upcoming" | "past";

export interface RacingCardProps {
  race: Race;
  isPast: boolean;
}

export interface RacingListProps {
  races: Race[];
  isPast: boolean;
}

export interface RacingTabsProps {
  activeTab: RacingTab;
  onTabChange: (tab: RacingTab) => void;
}

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
}

export interface SeasonFilterProps {
  seasons: string[];
  selected: string;
  onChange: (value: string) => void;
}
