import { useState, useMemo } from "react";
import { DriverStats } from "@/lib/types/drivers";
import { FilterOptions } from "@/lib/types/vote";
import { useQuery } from "@apollo/client/react";
import { DriversResponse, GET_DRIVERS } from "@/lib/graphql/f1";

const NO_DRIVERS: DriverStats[] = [];

export function useDriverData() {
  const { data, loading, error: queryError } =
    useQuery<DriversResponse>(GET_DRIVERS);
  const drivers = data?.drivers ?? NO_DRIVERS;
  const error = queryError
    ? "Erreur lors du chargement des données des pilotes."
    : null;
  const [filters, setFilters] = useState<FilterOptions>({
    search: "",
    sortBy: "averagePosition",
    sortOrder: "asc",
    teamFilter: "all",
    minPoints: 0,
    maxPoints: 500,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const driversPerPage = 6;

  const filteredAndSortedDrivers = useMemo(() => {
    return drivers
      .filter((driver) => {
        const searchMatch = driver.name
          .toLowerCase()
          .includes(filters.search.toLowerCase());

        const teamMatch =
          filters.teamFilter === "all" ||
          driver.team.toLowerCase().includes(filters.teamFilter.toLowerCase());

        const pointsMatch =
          driver.stats.points >= filters.minPoints &&
          driver.stats.points <= filters.maxPoints;

        return searchMatch && teamMatch && pointsMatch;
      })
      .sort((a, b) => {
        const aValue = a.stats[filters.sortBy as keyof typeof a.stats];
        const bValue = b.stats[filters.sortBy as keyof typeof b.stats];

        if (typeof aValue === "number" && typeof bValue === "number") {
          return filters.sortOrder === "asc"
            ? aValue - bValue
            : bValue - aValue;
        }
        return 0;
      });
  }, [drivers, filters]);

  const paginatedDrivers = useMemo(() => {
    const startIndex = (currentPage - 1) * driversPerPage;
    const endIndex = startIndex + driversPerPage;
    return filteredAndSortedDrivers.slice(startIndex, endIndex);
  }, [filteredAndSortedDrivers, currentPage]);

  const totalPages = Math.ceil(
    filteredAndSortedDrivers.length / driversPerPage
  );
  const uniqueTeams = Array.from(new Set(drivers.map((d) => d.team))).sort();

  const resetFilters = () => {
    setFilters({
      search: "",
      sortBy: "averagePosition",
      sortOrder: "asc",
      teamFilter: "all",
      minPoints: 0,
      maxPoints: 500,
    });
  };

  return {
    drivers,
    loading,
    error,
    filters,
    setFilters,
    resetFilters,
    currentPage,
    setCurrentPage,
    paginatedDrivers,
    filteredAndSortedDrivers,
    totalPages,
    uniqueTeams,
  };
}
