import type { Prisma, User as DbUser } from 'generated/prisma';
import { UUID } from 'crypto';
import { User } from '../user/user.graphmodel';
import { League } from './league.graphmodel';

/** Relations nécessaires pour construire la réponse d'une league. */
export const leagueInclude = {
  avatar: true,
  UserLeague: { include: { user: true } },
} satisfies Prisma.LeagueInclude;

type DbLeague = Prisma.LeagueGetPayload<{ include: typeof leagueInclude }>;

function toUser(user: DbUser): User {
  return {
    id: user.id as UUID,
    clerkId: user.clerkId,
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    password: '',
    leagues: [],
  };
}

export function toLeague(league: DbLeague): League {
  const admin = league.UserLeague.find((ul) => ul.isAdmin);
  return {
    id: league.id as UUID,
    name: league.name,
    private: league.private,
    joinCode: league.joinCode,
    avatar: league.avatar
      ? { id: league.avatar.id as UUID, url: league.avatar.picture }
      : null,
    admin: admin ? toUser(admin.user) : null,
    members: league.UserLeague.map((ul) => toUser(ul.user)),
  };
}
