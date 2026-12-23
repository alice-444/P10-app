export interface RaceLine {
  pilotId: string;
  position: number;
  isDNF: boolean;
  fastestLapRank: number | null;
}

/** Forme d'un pilote, calculée depuis les résultats en base (du plus ancien au plus récent). */
export function driverForm(lines: RaceLine[]) {
  const positions = lines.map((line) => line.position);
  return {
    previousRaces: positions,
    averagePosition: positions.length
      ? positions.reduce((sum, p) => sum + p, 0) / positions.length
      : 0,
    podiums: lines.filter((l) => !l.isDNF && l.position <= 3).length,
    fastestLaps: lines.filter((l) => l.fastestLapRank === 1).length,
  };
}

/** Une course est considérée terminée 2 h après son départ. */
export function isFinished(date: string, time: string | null, now = new Date()) {
  const start = new Date(`${date}T${time || '23:59:59Z'}`);
  return now.getTime() - start.getTime() > 2 * 60 * 60 * 1000;
}
