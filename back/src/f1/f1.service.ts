import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Race, DriverSummary, RaceResult } from './f1.graphmodel';
import { driverForm } from './f1.stats';

/** Lecture seule, depuis la base : aucune requête externe ici. */
@Injectable()
export class F1Service {
  constructor(private prisma: PrismaService) {}

  async getRaces(): Promise<Race[]> {
    const races = await this.prisma.grandPrix.findMany({
      where: { round: { not: null } },
      include: { track: true },
      orderBy: [{ season: 'asc' }, { round: 'asc' }],
    });
    return races.map((gp) => ({
      id: gp.id,
      season: gp.season,
      // La requête écarte les courses sans numéro
      round: gp.round ?? 0,
      name: gp.name ?? '',
      date: gp.date,
      time: gp.time,
      circuitName: gp.track.trackName,
      country: gp.track.countryName,
      locality: gp.track.locality ?? '',
    }));
  }

  /** null quand la saison est terminée et que la suivante n'est pas publiée. */
  async getNextRace(): Promise<Race | null> {
    const now = Date.now();
    const races = await this.getRaces();
    return (
      races.find(
        (r) => new Date(`${r.date}T${r.time || '23:59:59Z'}`).getTime() > now,
      ) ?? null
    );
  }

  /** Classement d'une course ; vide tant que les résultats ne sont pas publiés. */
  async getRaceResults(raceId: string): Promise<RaceResult[]> {
    const lines = await this.prisma.grandPrixRanking.findMany({
      where: { grandPrixId: raceId },
      include: { pilot: true },
      orderBy: { position: 'asc' },
    });
    const teams = await this.prisma.team.findMany();
    const teamNames = new Map(teams.map((t) => [t.id, t.name]));

    return lines.map((line) => ({
      position: line.position,
      number: line.pilot.number,
      driver: line.pilot.name,
      team: teamNames.get(line.teamId ?? '') ?? '',
      points: line.points ?? 0,
      isDNF: line.isDNF,
    }));
  }

  /** Pilotes de la dernière saison ayant des résultats. */
  async getDrivers(): Promise<DriverSummary[]> {
    const latest = await this.prisma.grandPrix.findFirst({
      where: { ranking: { some: {} } },
      orderBy: { season: 'desc' },
    });
    if (!latest) return [];

    const lines = await this.prisma.grandPrixRanking.findMany({
      where: { grandPrix: { season: latest.season } },
      include: { pilot: true, grandPrix: true },
      orderBy: { grandPrix: { round: 'asc' } },
    });
    const teams = await this.prisma.team.findMany();
    const teamNames = new Map(teams.map((t) => [t.id, t.name]));

    const byPilot = new Map<string, typeof lines>();
    for (const line of lines) {
      byPilot.set(line.pilotId, [...(byPilot.get(line.pilotId) ?? []), line]);
    }

    const drivers = [...byPilot.values()].map((races) => {
      const { pilot, teamId } = races[races.length - 1];
      return { pilot, team: teamNames.get(teamId ?? '') ?? '', races };
    });
    const teamPoints = new Map<string, number>();
    for (const { pilot, team } of drivers) {
      teamPoints.set(team, (teamPoints.get(team) ?? 0) + pilot.points);
    }
    const best = Math.max(0, ...teamPoints.values());

    return drivers.map(({ pilot, team, races }) => ({
      driverId: pilot.externalId ?? pilot.id,
      name: pilot.name,
      team,
      stats: {
        ...driverForm(races),
        points: pilot.points,
        wins: pilot.wins,
        teamPerformance: best ? (teamPoints.get(team) ?? 0) / best : 0,
      },
    }));
  }
}
