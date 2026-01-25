import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SupabaseModule } from '../supabase';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { OptionalAuthGuard } from './guards/optional-auth.guard';
import { SupabaseAuthGuard } from './guards/supabase-auth.guard';

@Module({
  imports: [ConfigModule, SupabaseModule],
  controllers: [AuthController],
  providers: [AuthService, SupabaseAuthGuard, OptionalAuthGuard],
  exports: [AuthService, SupabaseAuthGuard, OptionalAuthGuard],
})
export class AuthModule {}
