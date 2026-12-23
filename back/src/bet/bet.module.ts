import { Module } from '@nestjs/common';
import { BetService } from './bet.service';
import { BetResolver } from './bet.resolver';
import { UserService } from 'src/user/user.service';

@Module({
  providers: [BetService, BetResolver, UserService],
})
export class BetModule {}
