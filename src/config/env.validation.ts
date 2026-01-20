import * as Joi from 'joi';

export const envSchema = Joi.object({
  // Server Configuration
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().port().default(3000),

  // Database
  DATABASE_URL: Joi.string().uri({ scheme: 'postgresql' }).required(),

  // Supabase Configuration
  SUPABASE_URL: Joi.string().uri().required(),
  SUPABASE_ANON_KEY: Joi.string().min(1).required(),
  SUPABASE_SERVICE_ROLE_KEY: Joi.string().min(1).required(),
  SUPABASE_STORAGE_BUCKET: Joi.string().default('products'),

  // Session Configuration
  SESSION_SECRET: Joi.string().min(32).required(),
  SESSION_COOKIE_NAME: Joi.string().default('ecommerce_sid'),
  SESSION_MAX_AGE_MS: Joi.number().positive().default(86400000),
  SESSION_SECURE_COOKIE: Joi.boolean().default(false),

  // Swagger Documentation
  SWAGGER_ENABLED: Joi.boolean().default(true),
  SWAGGER_PATH: Joi.string().default('api/docs'),
  SWAGGER_TITLE: Joi.string().default('E-Commerce API'),
  SWAGGER_DESCRIPTION: Joi.string().default(
    'Backend API for E-Commerce Platform',
  ),
  SWAGGER_VERSION: Joi.string().default('1.0'),

  // CORS Configuration
  CORS_ORIGIN: Joi.string().default('http://localhost:3000'),
  CORS_CREDENTIALS: Joi.boolean().default(true),
});

export interface EnvConfig {
  NODE_ENV: 'development' | 'production' | 'test';
  PORT: number;
  DATABASE_URL: string;
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  SUPABASE_STORAGE_BUCKET: string;
  SESSION_SECRET: string;
  SESSION_COOKIE_NAME: string;
  SESSION_MAX_AGE_MS: number;
  SESSION_SECURE_COOKIE: boolean;
  SWAGGER_ENABLED: boolean;
  SWAGGER_PATH: string;
  SWAGGER_TITLE: string;
  SWAGGER_DESCRIPTION: string;
  SWAGGER_VERSION: string;
  CORS_ORIGIN: string;
  CORS_CREDENTIALS: boolean;
}

export function validateEnv(config: Record<string, unknown>): EnvConfig {
  const { error, value } = envSchema.validate(config, {
    abortEarly: false,
    stripUnknown: true,
  }) as { error?: Joi.ValidationError; value: EnvConfig };

  if (error) {
    const errorMessages = error.details
      .map((detail) => `  - ${detail.path.join('.')}: ${detail.message}`)
      .join('\n');
    throw new Error(`Environment validation failed:\n${errorMessages}`);
  }

  return value;
}
