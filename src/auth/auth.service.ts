import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import type {
  DatabaseType,
  TransactionType,
} from '../database/database.module';
import { DRIZZLE } from '../database/database.module';
import * as schema from '../database/schema';
import { NewProfile, profiles } from '../database/schema';

export interface SyncUserData {
  id: string;
  email?: string;
  username?: string;
  avatarUrl?: string;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(DRIZZLE)
    private readonly db: DatabaseType,
  ) {}

  /**
   * Sync user profile from Supabase Auth to our profiles table.
   * Creates a new profile if doesn't exist, updates if exists.
   * @param userData - User data from Supabase Auth
   * @param tx - Optional transaction to use
   */
  async syncUserProfile(
    userData: SyncUserData,
    tx?: TransactionType,
  ): Promise<schema.Profile> {
    const manager = tx ?? this.db;
    const existingProfile = await manager
      .select()
      .from(profiles)
      .where(eq(profiles.id, userData.id))
      .limit(1);

    if (existingProfile.length > 0) {
      // Update existing profile
      const [updated] = await manager
        .update(profiles)
        .set({
          username: userData.username || existingProfile[0].username,
          avatarUrl: userData.avatarUrl || existingProfile[0].avatarUrl,
          updatedAt: new Date(),
        })
        .where(eq(profiles.id, userData.id))
        .returning();

      return updated;
    }

    // Create new profile
    const newProfile: NewProfile = {
      id: userData.id,
      username:
        userData.username || userData.email?.split('@')[0] || 'Anonymous',
      avatarUrl: userData.avatarUrl || null,
    };

    const [created] = await manager
      .insert(profiles)
      .values(newProfile)
      .returning();

    return created;
  }

  /**
   * Get profile by ID
   * @param userId - The user's ID (from Supabase auth.users)
   * @param tx - Optional transaction to use
   */
  async getProfileById(
    userId: string,
    tx?: TransactionType,
  ): Promise<schema.Profile | null> {
    const manager = tx ?? this.db;
    const [profile] = await manager
      .select()
      .from(profiles)
      .where(eq(profiles.id, userId))
      .limit(1);

    return profile || null;
  }
}
