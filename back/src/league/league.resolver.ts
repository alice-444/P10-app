import { UseGuards } from '@nestjs/common';
import { Resolver, Query, Mutation, Args, Context } from '@nestjs/graphql';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard'; // Ajustez le chemin
import { LeagueService } from './league.service';
import type { AuthRequest } from '../auth/auth.types';
import {
  League,
  CreateLeagueInput,
  GetLeagueInput,
  DeleteLeagueResponse,
  JoinLeagueInput,
} from './league.graphmodel';

import { Public } from 'src/decorators/public.decorator';

@Resolver(() => League)
export class LeagueResolver {
  constructor(private readonly leagueService: LeagueService) {}

  @UseGuards(ClerkAuthGuard)
  @Mutation(() => League)
  async createLeague(
    @Args('createLeagueInput') createLeagueInput: CreateLeagueInput,
    @Context() context: { req: AuthRequest },
  ): Promise<League> {
    const userId = await this.leagueService.requireUserId(
      context.req,
      'create',
    );
    return this.leagueService.createLeague(createLeagueInput, userId);
  }

  @Public()
  @Query(() => [League])
  async getAllLeagues(): Promise<League[]> {
    return this.leagueService.getAllLeagues();
  }

  @Public()
  @Query(() => League)
  async getLeague(
    @Args('input') getLeagueInput: GetLeagueInput,
  ): Promise<League> {
    return this.leagueService.getLeague(getLeagueInput);
  }

  @Public()
  @Mutation(() => League)
  async joinLeague(
    @Args('joinLeague') joinLeagueInput: JoinLeagueInput,
    @Context() context: { req: AuthRequest },
  ): Promise<League> {
    const userId = await this.leagueService.requireUserId(context.req, 'join');
    return this.leagueService.joinLeague(joinLeagueInput, userId);
  }

  @Public()
  @Mutation(() => DeleteLeagueResponse)
  async deleteLeague(
    @Args('leagueId', { type: () => String }) leagueId: string,
    @Context() context: { req: AuthRequest },
  ): Promise<{ success: boolean; message: string }> {
    const userId = await this.leagueService.requireUserId(
      context.req,
      'delete',
    );
    return this.leagueService.deleteLeague(leagueId, userId);
  }
}
