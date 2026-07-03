import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('8h'),
  FRONTEND_ORIGIN: z.string().url(),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900000),
  RATE_LIMIT_MAX: z.coerce.number().default(300),
});

const _env = envSchema.parse(process.env);

export const config = {
  port: _env.PORT,
  nodeEnv: _env.NODE_ENV,
  isProduction: _env.NODE_ENV === 'production',
  databaseUrl: _env.DATABASE_URL,
  jwtSecret: _env.JWT_SECRET,
  jwtExpiresIn: _env.JWT_EXPIRES_IN,
  frontendOrigin: _env.FRONTEND_ORIGIN,
  rateLimit: {
    windowMs: _env.RATE_LIMIT_WINDOW_MS,
    max: _env.RATE_LIMIT_MAX,
  },
};
