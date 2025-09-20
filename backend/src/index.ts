import 'reflect-metadata';
import { loadEnvironment } from './config/env';
import { createDataSource } from './db/data-source';
import { buildApp } from './app';

const bootstrap = async (): Promise<void> => {
  const env = loadEnvironment();
  const dataSource = createDataSource(env);
  await dataSource.initialize();

  const app = await buildApp({ env, dataSource });
  await app.listen({ port: env.PORT, host: '0.0.0.0' });
};

bootstrap().catch((error) => {
  console.error('Failed to bootstrap application', error);
  process.exit(1);
});
