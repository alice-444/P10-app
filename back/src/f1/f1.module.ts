import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { F1SyncService } from './f1-sync.service';
import { F1Controller } from './f1.controller';
import { F1Resolver } from './f1.resolver';
import { F1Service } from './f1.service';
import { JolpicaClient } from './jolpica.client';

@Module({
  controllers: [F1Controller],
  providers: [
    PrismaService,
    JolpicaClient,
    F1SyncService,
    F1Service,
    F1Resolver,
  ],
})
export class F1Module {}
