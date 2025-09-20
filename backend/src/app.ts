import Fastify, { FastifyInstance } from 'fastify';
import fastifyJwt from '@fastify/jwt';
import { AppContext } from './utils/types';
import { authRoutes } from './modules/auth/auth.routes';
import { roundRoutes } from './modules/rounds/rounds.routes';
import { AppError } from './utils/errors';
import { adminRoutes } from './modules/admin/admin.routes';

export const buildApp = async (ctx: AppContext): Promise<FastifyInstance> => {
  const app = Fastify({
    logger: ctx.env.NODE_ENV !== 'test'
  });

  app.decorate('ctx', ctx);

  await app.register(fastifyJwt, {
    secret: ctx.env.JWT_SECRET
  });

  app.decorate('authenticate', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch (error) {
      reply.code(401).send({ message: 'Unauthorized' });
    }
  });

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof AppError) {
      reply.code(error.statusCode).send({ message: error.message });
      return;
    }

    if ('validation' in error) {
      reply.code(400).send({ message: 'Validation failed', details: error.validation });
      return;
    }

    app.log.error(error);
    reply.code(500).send({ message: 'Internal server error' });
  });

  app.get('/health', async () => ({ status: 'ok' }));

  await app.register(authRoutes, { prefix: '/api/auth', ctx });
  await app.register(roundRoutes, { prefix: '/api/rounds', ctx });
  await app.register(adminRoutes, { prefix: '/api/admin', ctx });

  return app;
};
