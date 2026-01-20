import { Inject, Injectable } from "@nestjs/common";
import { eq } from "drizzle-orm";
import type {
  DatabaseType,
  TransactionType,
} from "../database/database.module";
import { DRIZZLE } from "../database/database.module";
import * as schema from "../database/schema";
import { NewUser, users } from "../database/schema";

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
   * Sync user profile from Supabase Auth to our users table.
   * Creates a new user if doesn't exist, updates if exists.
   * @param userData - User data from Supabase Auth
   * @param tx - Optional transaction to use
   */
  async syncUserProfile(
    userData: SyncUserData,
    tx?: TransactionType,
  ): Promise<schema.User> {
    const manager = tx ?? this.db;
    const existingUser = await manager
      .select()
      .from(users)
      .where(eq(users.id, userData.id))
      .limit(1);

    if (existingUser.length > 0) {
      // Update existing user
      const [updated] = await manager
        .update(users)
        .set({
          username: userData.username || existingUser[0].username,
          avatarUrl: userData.avatarUrl || existingUser[0].avatarUrl,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userData.id))
        .returning();

      return updated;
    }

    // Create new user
    const newUser: NewUser = {
      id: userData.id,
      username:
        userData.username || userData.email?.split("@")[0] || "Anonymous",
      avatarUrl: userData.avatarUrl || null,
    };

    const [created] = await manager.insert(users).values(newUser).returning();

    return created;
  }

  /**
   * Get user by ID
   * @param userId - The user's ID
   * @param tx - Optional transaction to use
   */
  async getUserById(
    userId: string,
    tx?: TransactionType,
  ): Promise<schema.User | null> {
    const manager = tx ?? this.db;
    const [user] = await manager
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    return user || null;
  }
}
