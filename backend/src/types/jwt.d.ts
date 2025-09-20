import '@fastify/jwt';
import { UserRole } from '../entities/UserEntity';

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: {
      sub: string;
      role: UserRole;
      username: string;
    };
    user: {
      sub: string;
      role: UserRole;
      username: string;
    };
  }
}
