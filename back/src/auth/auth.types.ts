/** Contenu du jeton Clerk utilisé par l'API. */
export interface ClerkTokenPayload {
  sub: string;
  email?: string;
}

/** Requête HTTP, complétée par ClerkAuthGuard sur les routes protégées. */
export interface AuthRequest {
  headers: { authorization?: string };
  user?: { id: string; clerkId: string; userId: string; email?: string };
  auth?: ClerkTokenPayload & { userId: string };
}
