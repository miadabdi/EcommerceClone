import { validateEnv } from "./env.validation";

export default () => {
  const env = validateEnv(process.env);

  return {
    nodeEnv: env.NODE_ENV,
    port: env.PORT,

    database: {
      url: env.DATABASE_URL,
    },

    supabase: {
      url: env.SUPABASE_URL,
      anonKey: env.SUPABASE_ANON_KEY,
      serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY,
      storageBucket: env.SUPABASE_STORAGE_BUCKET,
    },

    session: {
      secret: env.SESSION_SECRET,
      cookieName: env.SESSION_COOKIE_NAME,
      maxAge: env.SESSION_MAX_AGE_MS,
      secureCookie: env.SESSION_SECURE_COOKIE,
    },

    swagger: {
      enabled: env.SWAGGER_ENABLED,
      path: env.SWAGGER_PATH,
      title: env.SWAGGER_TITLE,
      description: env.SWAGGER_DESCRIPTION,
      version: env.SWAGGER_VERSION,
    },

    cors: {
      origin: env.CORS_ORIGIN,
      credentials: env.CORS_CREDENTIALS,
    },
  };
};

export type AppConfig = ReturnType<typeof import("./configuration").default>;
