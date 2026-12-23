import { Query, Resolver } from '@nestjs/graphql';
import { Public } from '../decorators/public.decorator';
import { DriverSummary, Race } from './f1.graphmodel';
import { F1Service } from './f1.service';

@Public()
@Resolver()
export class F1Resolver {
  constructor(private f1Service: F1Service) {}

  @Query(() => [Race])
  races(): Promise<Race[]> {
    return this.f1Service.getRaces();
  }

  @Query(() => Race, { nullable: true })
  nextRace(): Promise<Race | null> {
    return this.f1Service.getNextRace();
  }

  @Query(() => [DriverSummary])
  drivers(): Promise<DriverSummary[]> {
    return this.f1Service.getDrivers();
  }
}
