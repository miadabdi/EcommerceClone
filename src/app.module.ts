import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import configuration from "./config/configuration";
import { DatabaseModule } from "./database/database.module";
import { SupabaseModule } from "./supabase";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: [".env.local", ".env"],
    }),
    SupabaseModule,
    DatabaseModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
