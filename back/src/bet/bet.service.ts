import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import { Bet, CreateBetInput } from './bet.graphmodel';
import { UUID } from 'crypto';
import { UserService } from 'src/user/user.service';

@Injectable()
export class BetService {
  constructor(
    private prisma: PrismaService,
    private userService: UserService,
  ) {}

  async createBet(betInput: CreateBetInput): Promise<Bet> {
    const bet = await this.prisma.bet.create({
      data: {
        grandPrixId: betInput.grandPrixId,
        pilotP10Id: betInput.pilotId,
        userId: betInput.userId,
      },
    });

    return {
      id: bet.id as UUID,
      user: await this.userService.getUser({ clerkId: bet.userId }),
      grandPrix: {
        id: bet.grandPrixId as UUID,
      },
      pilot: {
        id: bet.pilotP10Id as UUID,
      },
    };
  }

  async getBetByUserAndGrandPrix(getBetByUserAndGrandPrixInput: {
    grandPrixId: UUID;
    userId: UUID;
  }): Promise<Bet | null> {
    const bet = await this.prisma.bet.findFirst({
      where: {
        grandPrixId: getBetByUserAndGrandPrixInput.grandPrixId,
        userId: getBetByUserAndGrandPrixInput.userId,
      },
    });

    if (!bet) {
      return null;
    }

    return {
      id: bet.id as UUID,
      user: await this.userService.getUser({ clerkId: bet.userId }),
      grandPrix: {
        id: bet.grandPrixId as UUID,
      },
      pilot: {
        id: bet.pilotP10Id as UUID,
      },
    };
  }
}
