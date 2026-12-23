import {
  Injectable,
  NotFoundException,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { Prisma } from 'generated/prisma';
import { AuthRequest } from '../auth/auth.types';
import { PrismaService } from '../prisma.service';
import {
  League,
  CreateLeagueInput,
  GetLeagueInput,
  JoinLeagueInput,
} from './league.graphmodel';
import { leagueInclude, toLeague } from './league.mapper';
import { errorMessage } from '../utils/error-message';

@Injectable()
export class LeagueService {
  constructor(private prisma: PrismaService) {}

  /** Identifiant en base de l'utilisateur connecté, en REST comme en GraphQL. */
  async requireUserId(req: AuthRequest, action: string): Promise<string> {
    const clerkId = req.user?.clerkId || req.auth?.userId;
    if (!clerkId) {
      throw new UnauthorizedException(
        `User authentication required to ${action} a league`,
      );
    }

    const user = await this.prisma.user.findUnique({ where: { clerkId } });
    if (!user) {
      throw new NotFoundException('User not found in the database');
    }
    return user.id;
  }

  async createLeague(
    createLeagueInput: CreateLeagueInput,
    userId: string,
  ): Promise<League> {
    // Generate a random 8-character alphanumeric join code
    const joinCode = Math.random().toString(36).substring(2, 10).toUpperCase();

    try {
      // Écriture imbriquée : la league et son admin sont créés ensemble ou pas du tout.
      const league = await this.prisma.league.create({
        data: {
          name: createLeagueInput.name,
          private: createLeagueInput.private ?? false,
          joinCode,
          UserLeague: { create: { userId, isAdmin: true } },
        },
        include: leagueInclude,
      });
      return toLeague(league);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002' &&
        String(error.meta?.target).includes('joinCode')
      ) {
        throw new Error(
          'Failed to generate a unique join code. Please try again.',
        );
      }
      throw error;
    }
  }

  async getAllLeagues(): Promise<League[]> {
    const leagues = await this.prisma.league.findMany({
      include: leagueInclude,
    });
    return leagues.map(toLeague);
  }

  async joinLeague(
    joinLeagueInput: JoinLeagueInput,
    userId: string,
  ): Promise<League> {
    const { leagueId, joinCode } = joinLeagueInput;

    // 1. Vérifier que l'ID de la league est fourni
    if (!leagueId) {
      throw new BadRequestException('League ID is required');
    }

    // 2. Trouver la league avec l'ID fourni
    const league = await this.prisma.league.findUnique({
      where: { id: leagueId },
    });

    if (!league) {
      throw new NotFoundException(`League with ID ${leagueId} not found`);
    }

    if (league.private) {
      if (!joinCode) {
        throw new BadRequestException(
          'Join code is required for private leagues',
        );
      }

      if (joinCode !== league.joinCode) {
        throw new BadRequestException('Invalid join code for this league');
      }
    }

    const existingMembership = await this.prisma.userLeague.findFirst({
      where: {
        userId: userId,
        leagueId: league.id,
      },
    });

    if (existingMembership) {
      throw new BadRequestException('You are already a member of this league');
    }

    try {
      await this.prisma.userLeague.create({
        data: {
          userId: userId,
          leagueId: league.id,
          isAdmin: false,
        },
      });

      const updatedLeague = await this.prisma.league.findUniqueOrThrow({
        where: { id: league.id },
        include: leagueInclude,
      });

      return toLeague(updatedLeague);
    } catch (error) {
      throw new Error(`Failed to join league: ${errorMessage(error)}`);
    }
  }

  async getLeague(getLeagueInput: GetLeagueInput): Promise<League> {
    const { id, name } = getLeagueInput;

    // Construire la condition de recherche
    const whereCondition: Prisma.LeagueWhereInput = {};
    if (id) whereCondition.id = id;
    if (name) whereCondition.name = name;

    // Rechercher la league
    const league = await this.prisma.league.findFirst({
      where: whereCondition,
      include: leagueInclude,
    });

    if (!league) {
      throw new NotFoundException('League not found');
    }

    return toLeague(league);
  }

  async deleteLeague(
    leagueId: string,
    userId: string,
  ): Promise<{ success: boolean; message: string }> {
    // 1. Vérifier que la league existe
    const league = await this.prisma.league.findUnique({
      where: { id: leagueId },
      include: {
        UserLeague: {
          where: { isAdmin: true },
          include: { user: true },
        },
      },
    });

    if (!league) {
      throw new NotFoundException(`League with ID ${leagueId} not found`);
    }

    // 2. Vérifier que l'utilisateur est admin de cette league
    const isAdmin = league.UserLeague.some((ul) => ul.userId === userId);

    if (!isAdmin) {
      throw new BadRequestException(
        'Only the league admin can delete the league',
      );
    }

    try {
      // 3. Utiliser une transaction pour supprimer la league et toutes ses relations
      await this.prisma.$transaction(async (prisma) => {
        // Supprimer d'abord les relations UserLeague
        await prisma.userLeague.deleteMany({
          where: { leagueId: leagueId },
        });

        // Supprimer ensuite les avatars associés (si votre modèle les gère)
        if (league.avatarId) {
          await prisma.avatar.delete({
            where: { id: league.avatarId },
          });
        }

        // Supprimer finalement la league
        await prisma.league.delete({
          where: { id: leagueId },
        });
      });

      return {
        success: true,
        message: `League "${league.name}" successfully deleted`,
      };
    } catch (error) {
      throw new Error(`Failed to delete league: ${errorMessage(error)}`);
    }
  }
}
