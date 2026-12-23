import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/** Une seule instance, donc un seul pool de connexions pour toute l'API. */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
