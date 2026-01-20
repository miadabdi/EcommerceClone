import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AuthService } from "./auth.service";
import { OptionalAuthGuard } from "./guards/optional-auth.guard";
import { SupabaseAuthGuard } from "./guards/supabase-auth.guard";

@Module({
  imports: [ConfigModule],
  providers: [AuthService, SupabaseAuthGuard, OptionalAuthGuard],
  exports: [AuthService, SupabaseAuthGuard, OptionalAuthGuard],
})
export class AuthModule {}
