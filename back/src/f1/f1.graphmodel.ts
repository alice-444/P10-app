import { Field, Float, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class Race {
  @Field(() => String)
  id: string;

  @Field(() => String)
  season: string;

  @Field(() => Int)
  round: number;

  @Field(() => String)
  name: string;

  @Field(() => String)
  date: string;

  @Field(() => String, { nullable: true })
  time?: string | null;

  @Field(() => String)
  circuitName: string;

  @Field(() => String)
  country: string;

  @Field(() => String)
  locality: string;
}

@ObjectType()
export class DriverStatsValues {
  @Field(() => [Int])
  previousRaces: number[];

  @Field(() => Float)
  averagePosition: number;

  @Field(() => Float)
  teamPerformance: number;

  @Field(() => Float)
  points: number;

  @Field(() => Int)
  wins: number;

  @Field(() => Int)
  podiums: number;

  @Field(() => Int)
  fastestLaps: number;
}

@ObjectType()
export class DriverSummary {
  @Field(() => String)
  driverId: string;

  @Field(() => String)
  name: string;

  @Field(() => String)
  team: string;

  @Field(() => DriverStatsValues)
  stats: DriverStatsValues;
}

@ObjectType()
export class RaceResult {
  @Field(() => Int)
  position: number;

  @Field(() => Int, { nullable: true })
  number?: number | null;

  @Field(() => String)
  driver: string;

  @Field(() => String)
  team: string;

  @Field(() => Float)
  points: number;

  @Field(() => Boolean)
  isDNF: boolean;
}
