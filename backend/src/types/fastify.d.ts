import { FastifyReply, FastifyRequest } from 'fastify';
import { AppContext } from '../utils/types';
import { UserRole } from '../entities/UserEntity';

declare module 'fastify' {
  interface FastifyInstance {
    ctx: AppContext;
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }

  interface FastifyRequest {
    user: {
      sub: string;
      role: UserRole;
      username: string;
    };
  }
}
