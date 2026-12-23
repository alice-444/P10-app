import { Module } from '@nestjs/common';
import { PilotteamService } from './pilotteam.service';
import { PilotteamResolver } from './pilotteam.resolver';

@Module({
  providers: [PilotteamService, PilotteamResolver],
})
export class PilotteamModule {}
