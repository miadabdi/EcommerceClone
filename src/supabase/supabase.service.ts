import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from '@supabase/supabase-js';

type SupabaseClientType = ReturnType<typeof createClient>;

@Injectable()
export class SupabaseService {
  private readonly anonClient: SupabaseClientType;
  private readonly serviceRoleClient: SupabaseClientType;

  constructor(private configService: ConfigService) {
    const supabaseUrl = this.configService.get<string>('supabase.url');
    const supabaseAnonKey = this.configService.get<string>('supabase.anonKey');
    const serviceRoleKey = this.configService.get<string>(
      'supabase.serviceRoleKey',
    );

    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Supabase configuration is missing');
    }

    // Client with anon key - for auth verification
    this.anonClient = createClient(supabaseUrl, supabaseAnonKey);

    // Client with service role key - for privileged operations (storage, admin)
    if (serviceRoleKey) {
      this.serviceRoleClient = createClient(supabaseUrl, serviceRoleKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      });
    } else {
      // Fallback to anon client if service role key is not configured
      this.serviceRoleClient = this.anonClient;
    }
  }

  /**
   * Get the Supabase client with anon key.
   * Use for auth verification and public operations.
   */
  getClient(): SupabaseClientType {
    return this.anonClient;
  }

  /**
   * Get the Supabase client with service role key.
   * Use for privileged operations like storage uploads and admin tasks.
   */
  getServiceRoleClient(): SupabaseClientType {
    return this.serviceRoleClient;
  }
}
