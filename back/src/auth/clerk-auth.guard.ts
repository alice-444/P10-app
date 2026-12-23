import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Reflector } from '@nestjs/core';
import { AuthRequest, ClerkTokenPayload } from './auth.types';
import { errorMessage } from '../utils/error-message';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class ClerkAuthGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Vérifier si la route est marquée comme publique
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Si c'est une route publique, permettre l'accès sans token
    if (isPublic) {
      return true;
    }

    // La requête n'est pas au même endroit en GraphQL et en REST
    const req: AuthRequest =
      context.getType<string>() === 'graphql'
        ? GqlExecutionContext.create(context).getContext().req
        : context.switchToHttp().getRequest();

    // Extraire le token Authorization
    const authHeader = req.headers.authorization;
    const token = authHeader?.replace('Bearer ', '');

    if (!token) {
      throw new UnauthorizedException('No authentication token provided');
    }

    try {
      // Valider le token Clerk
      const decodedToken = await this.validateClerkToken(token);
      req.user = {
        id: decodedToken.sub,
        clerkId: decodedToken.sub,
        email: decodedToken.email,
        userId: decodedToken.sub,
      };

      req.auth = {
        userId: decodedToken.sub,
        ...decodedToken,
      };

      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid authentication token');
    }
  }

  private async validateClerkToken(token: string): Promise<ClerkTokenPayload> {
    try {
      // Pour l'instant, une validation basique - remplacez par la vraie validation Clerk
      const base64Payload = token.split('.')[1];
      if (!base64Payload) {
        throw new Error('Invalid token format');
      }

      const payload = JSON.parse(
        Buffer.from(base64Payload, 'base64').toString(),
      );

      // Vérifications basiques
      if (!payload.sub) {
        throw new Error('Invalid token - no subject');
      }

      return payload;
    } catch (error) {
      throw new Error(`Token validation failed: ${errorMessage(error)}`);
    }
  }
}
