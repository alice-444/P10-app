import { Module } from '@nestjs/common';
import { LeagueService } from './league.service';
import { LeagueResolver } from './league.resolver';
import { PrismaService } from '../prisma.service';

@Module({
  providers: [
    LeagueResolver,
    LeagueService,
    PrismaService,
  ],
  exports: [LeagueService],
})
export class LeagueModule {}
