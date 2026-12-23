import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import type { Prisma } from 'generated/prisma';
import { PrismaService } from '../prisma.service';
import { JolpicaClient } from './jolpica.client';
import {
  JolpicaResult,
  RacesData,
  ResultsData,
  StandingsData,
} from './jolpica.types';
import { errorMessage } from '../utils/error-message';
import { isFinished } from './f1.stats';

const HOUR_MS = 60 * 60 * 1000;

@Injectable()
export class F1SyncService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(F1SyncService.name);
  private timer?: NodeJS.Timeout;
  private lastCalendarSync = 0;
  private standingsOutdated = true; // rechargé aussi au démarrage
  private running = false;

  constructor(
    private prisma: PrismaService,
    private jolpica: JolpicaClient,
  ) {}

  onModuleInit() {
    // Non bloquant : l'API démarre même si Jolpica est indisponible.
    void this.sync();
    this.timer = setInterval(() => void this.sync(), HOUR_MS);
  }

  onModuleDestroy() {
    clearInterval(this.timer);
  }

  /** Calendrier une fois par jour ; résultats chaque heure tant qu'il en manque. */
  async sync(): Promise<void> {
    if (this.running) return;
    this.running = true;
    try {
      if (Date.now() - this.lastCalendarSync >= 24 * HOUR_MS) {
        await this.syncCalendar();
        this.lastCalendarSync = Date.now();
      }
      await this.syncResults();
    } catch (error) {
      // Les données déjà en base restent affichées, on réessaie dans une heure.
      this.logger.error(`Synchronisation interrompue : ${errorMessage(error)}`);
    } finally {
      this.running = false;
    }
  }

  private async syncCalendar() {
    const current = await this.jolpica.get<RacesData>('current.json');
    const season = Number(current.MRData.RaceTable.season);
    // La saison suivante est publiée avant que "current" ne bascule.
    const next = await this.jolpica.get<RacesData>(`${season + 1}.json`);

    for (const race of [
      ...current.MRData.RaceTable.Races,
      ...next.MRData.RaceTable.Races,
    ]) {
      const { Circuit } = race;
      const track = {
        trackName: Circuit.circuitName,
        countryName: Circuit.Location.country,
        locality: Circuit.Location.locality,
      };
      const { id: trackId } = await this.prisma.track.upsert({
        where: { externalId: Circuit.circuitId },
        create: { externalId: Circuit.circuitId, ...track },
        update: track,
      });
      const data = {
        name: race.raceName,
        date: race.date,
        time: race.time ?? null,
        trackId,
      };
      const key = { season: race.season, round: Number(race.round) };
      await this.prisma.grandPrix.upsert({
        where: { season_round: key },
        create: { ...key, ...data },
        update: data,
      });
    }
  }

  private async syncResults() {
    const missing = await this.prisma.grandPrix.findMany({
      where: {
        round: { not: null },
        // Jamais chargée, ou chargée avant l'enregistrement des points
        OR: [
          { ranking: { none: {} } },
          { ranking: { some: { points: null } } },
        ],
      },
      orderBy: [{ season: 'asc' }, { round: 'asc' }],
    });

    for (const gp of missing.filter((g) => isFinished(g.date, g.time))) {
      const data = await this.jolpica.get<ResultsData>(
        `${gp.season}/${gp.round}/results.json?limit=100`,
      );
      const results = data.MRData.RaceTable.Races[0]?.Results;
      if (!results) continue; // pas encore publiés

      const lines: Omit<
        Prisma.GrandPrixRankingCreateManyInput,
        'grandPrixId'
      >[] = [];
      for (const result of results) {
        lines.push(await this.toRankingLine(result, gp.season));
      }
      // Toute la course d'un coup : pas de classement à moitié enregistré.
      await this.prisma.$transaction([
        this.prisma.grandPrixRanking.deleteMany({
          where: { grandPrixId: gp.id },
        }),
        this.prisma.grandPrixRanking.createMany({
          data: lines.map((line) => ({ ...line, grandPrixId: gp.id })),
          skipDuplicates: true,
        }),
      ]);
      this.standingsOutdated = true;
    }

    if (this.standingsOutdated) {
      await this.syncStandings();
      this.standingsOutdated = false;
    }
  }

  private async toRankingLine(result: JolpicaResult, season: string) {
    const { Driver, Constructor } = result;
    const pilot = {
      name: `${Driver.givenName} ${Driver.familyName}`,
      acronym: Driver.code ?? null,
      number: Number(result.number) || null,
    };
    const { id: pilotId } = await this.prisma.pilot.upsert({
      where: { externalId: Driver.driverId },
      create: { externalId: Driver.driverId, ...pilot },
      update: pilot,
    });
    const { id: teamId } = await this.prisma.team.upsert({
      where: { externalId: Constructor.constructorId },
      create: {
        externalId: Constructor.constructorId,
        name: Constructor.name,
      },
      update: { name: Constructor.name },
    });
    const link = { pilotId, teamId, year: season };
    await this.prisma.pilotTeam.upsert({
      where: { pilotId_teamId_year: link },
      create: link,
      update: {},
    });

    return {
      pilotId,
      teamId,
      position: Number(result.position),
      // positionText vaut "R", "D"... quand le pilote n'est pas classé
      isDNF: Number.isNaN(Number(result.positionText)),
      grid: Number(result.grid),
      points: Number(result.points),
      status: result.status,
      fastestLapRank: Number(result.FastestLap?.rank) || null,
    };
  }

  private async syncStandings() {
    const data = await this.jolpica.get<StandingsData>(
      'current/driverStandings.json?limit=100',
    );
    const standings =
      data.MRData.StandingsTable.StandingsLists[0]?.DriverStandings ?? [];

    for (const standing of standings) {
      await this.prisma.pilot.updateMany({
        where: { externalId: standing.Driver.driverId },
        data: {
          points: Number(standing.points),
          wins: Number(standing.wins),
        },
      });
    }
  }
}
