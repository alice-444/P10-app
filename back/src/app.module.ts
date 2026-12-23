import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { join } from 'path';
import { AvatarModule } from './avatar/avatar.module';
import { BetModule } from './bet/bet.module';
import { F1Module } from './f1/f1.module';
import { LeagueModule } from './league/league.module';
import { PilotteamModule } from './pilotteam/pilotteam.module';
import { UserModule } from './user/user.module';
import { PrismaModule } from './prisma.module';
import { ConfigModule } from '@nestjs/config';
import type { AuthRequest } from './auth/auth.types';
import { ClerkAuthGuard } from './auth/clerk-auth.guard';
import { APP_GUARD } from '@nestjs/core';
import { UserController } from './user/user.controller';
import { LeagueController } from './league/league.controller';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      plugins: [ApolloServerPluginLandingPageLocalDefault()],
      playground: false,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      introspection: true,
      context: ({ req }: { req: AuthRequest }) => ({ req }),
    }),
    PrismaModule,
    AvatarModule,
    BetModule,
    F1Module,
    LeagueModule,
    PilotteamModule,
    UserModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  controllers: [AppController, UserController, LeagueController],
  providers: [AppService, { provide: APP_GUARD, useClass: ClerkAuthGuard }],
})
export class AppModule {}
