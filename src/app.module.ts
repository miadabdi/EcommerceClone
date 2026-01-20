import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth';
import { CartModule } from './cart';
import configuration from './config/configuration';
import { DatabaseModule } from './database/database.module';
import { ProductsModule } from './products';
import { ReviewsModule } from './reviews';
import { StorageModule } from './storage';
import { SupabaseModule } from './supabase';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: ['.env.local', '.env'],
    }),
    SupabaseModule,
    DatabaseModule,
    AuthModule,
    ProductsModule,
    ReviewsModule,
    CartModule,
    StorageModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
