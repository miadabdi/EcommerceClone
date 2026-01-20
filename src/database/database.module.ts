import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  drizzle,
  PostgresJsDatabase,
  PostgresJsTransaction,
} from 'drizzle-orm/postgres-js';
import { ExtractTablesWithRelations } from 'drizzle-orm/relations';
import postgres from 'postgres';
import * as schema from './schema';

export const DRIZZLE = Symbol('DRIZZLE');

/** Database instance type */
export type DatabaseType = PostgresJsDatabase<typeof schema>;

/** Transaction type for optional transaction parameter in service methods */
export type TransactionType = PostgresJsTransaction<
  typeof schema,
  ExtractTablesWithRelations<typeof schema>
>;

@Global()
@Module({
  providers: [
    {
      provide: DRIZZLE,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const databaseUrl = configService.get<string>('database.url');
        if (!databaseUrl) {
          throw new Error('DATABASE_URL is not configured');
        }

        const client = postgres(databaseUrl, {
          prepare: false, // Required for Supabase connection pooling
        });

        return drizzle(client, { schema });
      },
    },
  ],
  exports: [DRIZZLE],
})
export class DatabaseModule {}
