import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  Request,
  Delete,
} from '@nestjs/common';
import { LeagueService } from './league.service';
import type { AuthRequest } from '../auth/auth.types';
import {
  CreateLeagueInput,
  League,
  GetLeagueInput,
  JoinLeagueInput,
} from './league.graphmodel';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { Public } from 'src/decorators/public.decorator';

@ApiTags('Leagues')
@Controller('leagues')
export class LeagueController {
  constructor(private readonly leagueService: LeagueService) {}

  @Post()
  @Public()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create a new league only for authenticated users with Clerk',
    deprecated: true,
    description:
      "Indisponible pour le moment : répond toujours 401, la route ne lit pas le jeton. Crée une league dont l'utilisateur est administrateur.",
  })
  @ApiBody({
    type: CreateLeagueInput,
    examples: {
      publicLeague: {
        summary: 'Public League',
        description: 'Example for creating a public league',
        value: {
          name: 'My Public League',
          private: false,
        },
      },
      privateLeague: {
        summary: 'Private League',
        description: 'Example for creating a private league',
        value: {
          name: 'My Private League',
          private: true,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'League successfully created',
    type: League,
  })
  @ApiResponse({ status: 401, description: 'User authentication required' })
  @ApiResponse({ status: 404, description: 'User not found in database' })
  async createLeague(
    @Body() createLeagueInput: CreateLeagueInput,
    @Request() req: AuthRequest,
  ) {
    const userId = await this.leagueService.requireUserId(req, 'create');
    return this.leagueService.createLeague(createLeagueInput, userId);
  }

  @Get()
  @Public()
  @ApiOperation({
    summary: 'Get all leagues',
    description: 'Retrieves a list of all available leagues',
  })
  @ApiResponse({
    status: 200,
    description: 'List of all leagues',
    type: [League],
  })
  async getAllLeagues() {
    return this.leagueService.getAllLeagues();
  }

  @Post('join')
  @Public()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Join a league using its ID',
    deprecated: true,
    description:
      "Indisponible pour le moment : répond toujours 401, la route ne lit pas le jeton. Le code n'est requis que pour une league privée.",
  })
  @ApiBody({
    type: JoinLeagueInput,
    examples: {
      example: {
        value: {
          leagueId: '123e4567-e89b-12d3-a456-426614174000',
          joinCode: 'Non obligatoire pour les leagues publiques', // Optionnel pour les leagues publiques
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Successfully joined the league',
    type: League,
  })
  @ApiResponse({
    status: 400,
    description: 'Already a member or invalid join code',
  })
  @ApiResponse({ status: 401, description: 'User authentication required' })
  @ApiResponse({ status: 404, description: 'League not found' })
  async joinLeague(
    @Body() joinLeagueInput: JoinLeagueInput,
    @Request() req: AuthRequest,
  ) {
    const userId = await this.leagueService.requireUserId(req, 'join');
    return this.leagueService.joinLeague(joinLeagueInput, userId);
  }

  @Get(':id')
  @Public()
  @ApiOperation({
    summary: 'Get league by ID',
    description: 'Retrieves a specific league by its ID',
  })
  @ApiParam({ name: 'id', description: 'League ID' })
  @ApiResponse({ status: 200, description: 'League found', type: League })
  @ApiResponse({ status: 404, description: 'League not found' })
  async getLeagueById(@Param('id') id: string) {
    return this.leagueService.getLeague({ id });
  }

  @Get('by-name/:name')
  @Public()
  @ApiOperation({
    summary: 'Get league by name',
    description: 'Retrieves a league by its name',
  })
  @ApiParam({ name: 'name', description: 'League name' })
  @ApiResponse({ status: 200, description: 'League found', type: League })
  @ApiResponse({ status: 404, description: 'League not found' })
  async getLeagueByName(@Param('name') name: string) {
    return this.leagueService.getLeague({ name });
  }

  @Delete(':id')
  @Public()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Delete a league',
    deprecated: true,
    description:
      "Indisponible pour le moment : répond toujours 401, la route ne lit pas le jeton. Seul l'administrateur peut supprimer la league.",
  })
  @ApiParam({ name: 'id', description: 'League ID' })
  @ApiResponse({
    status: 200,
    description: 'League successfully deleted',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: {
          type: 'string',
          example: 'League "My League" successfully deleted',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Only the league admin can delete the league',
  })
  @ApiResponse({ status: 401, description: 'User authentication required' })
  @ApiResponse({ status: 404, description: 'League not found' })
  async deleteLeague(
    @Param('id') leagueId: string,
    @Request() req: AuthRequest,
  ) {
    const userId = await this.leagueService.requireUserId(req, 'delete');
    return this.leagueService.deleteLeague(leagueId, userId);
  }
}
