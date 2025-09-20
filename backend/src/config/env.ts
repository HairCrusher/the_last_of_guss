import 'dotenv/config';
import { z } from 'zod';

const booleanStringSchema = z
  .string()
  .transform((value) => value.trim().toLowerCase())
  .refine((value) => ['true', 'false', '1', '0', ''].includes(value), {
    message: 'Expected boolean-compatible value'
  })
  .transform((value) => value === 'true' || value === '1');

const envSchema = z.object({
  NODE_ENV: z.string().default('development'),
  PORT: z.coerce.number().int().min(1).default(3000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters long'),
  ROUND_DURATION: z.coerce.number().int().positive().default(60),
  COOLDOWN_DURATION: z.coerce.number().int().nonnegative().default(30),
  ORM_SYNCHRONIZE: booleanStringSchema.default('true')
});

export type Environment = z.infer<typeof envSchema> & {
  roundDurationSeconds: number;
  cooldownDurationSeconds: number;
};

export const loadEnvironment = (): Environment => {
  const parsed = envSchema.parse(process.env);

  return {
    ...parsed,
    roundDurationSeconds: parsed.ROUND_DURATION,
    cooldownDurationSeconds: parsed.COOLDOWN_DURATION
  };
};
