import { Controller, Get, Param } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../decorators/public.decorator';
import { DriverSummary, Race, RaceResult } from './f1.graphmodel';
import { F1Service } from './f1.service';

@ApiTags('F1')
@Public()
@Controller()
export class F1Controller {
  constructor(private f1Service: F1Service) {}

  @Get('races')
  @ApiOperation({ summary: 'Calendrier des courses en base' })
  @ApiOkResponse({ type: [Race] })
  races(): Promise<Race[]> {
    return this.f1Service.getRaces();
  }

  @Get('races/next')
  @ApiOperation({
    summary: 'Prochaine course',
    description:
      'Réponse vide quand la saison est terminée et que le calendrier suivant n\'est pas publié.',
  })
  @ApiOkResponse({ type: Race })
  nextRace(): Promise<Race | null> {
    return this.f1Service.getNextRace();
  }

  @Get('races/:id/results')
  @ApiOperation({
    summary: 'Classement d\'une course',
    description: 'Liste vide tant que les résultats ne sont pas publiés.',
  })
  @ApiOkResponse({ type: [RaceResult] })
  raceResults(@Param('id') id: string): Promise<RaceResult[]> {
    return this.f1Service.getRaceResults(id);
  }

  @Get('drivers')
  @ApiOperation({
    summary: 'Pilotes et leur forme',
    description: 'Dernière saison ayant des résultats.',
  })
  @ApiOkResponse({ type: [DriverSummary] })
  drivers(): Promise<DriverSummary[]> {
    return this.f1Service.getDrivers();
  }
}
