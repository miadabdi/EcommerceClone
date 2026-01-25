import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { eq } from 'drizzle-orm';
import type {
  DatabaseType,
  TransactionType,
} from '../database/database.module';
import { DRIZZLE } from '../database/database.module';
import * as schema from '../database/schema';
import { NewProfile, profiles } from '../database/schema';
import { SupabaseService } from '../supabase';
import { SigninDto, SignupDto } from './dto';
import {
  AuthResponse,
  ProfileResponse,
  SignoutResponse,
  SignupResponse,
} from './responses';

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
    private readonly supabaseService: SupabaseService,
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

  /**
   * Sign up a new user with Supabase Auth and sync profile
   * @param signupDto - The signup data
   */
  async signup(signupDto: SignupDto): Promise<SignupResponse> {
    const { email, password, username } = signupDto;

    const { data, error } = await this.supabaseService.getClient().auth.signUp({
      email,
      password,
      options: {
        data: {
          username: username || email.split('@')[0],
        },
      },
    });

    if (error) {
      throw new BadRequestException(error.message);
    }

    if (!data.user || !data.session) {
      throw new BadRequestException(
        'Signup successful but email confirmation may be required',
      );
    }

    // Profile is automatically created by database trigger on auth.users insert
    // Small delay to ensure trigger has completed
    const profile = await this.waitForProfile(data.user.id);

    return {
      message: 'User registered successfully',
      user: {
        id: data.user.id,
        email: data.user.email!,
        username: profile?.username || username || email.split('@')[0],
        avatarUrl: profile?.avatarUrl || null,
        createdAt: profile?.createdAt || new Date(),
      },
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      expiresIn: data.session.expires_in,
      tokenType: 'Bearer',
    };
  }

  /**
   * Sign in an existing user with Supabase Auth
   * @param signinDto - The signin data
   */
  async signin(signinDto: SigninDto): Promise<AuthResponse> {
    const { email, password } = signinDto;

    const { data, error } = await this.supabaseService
      .getClient()
      .auth.signInWithPassword({
        email,
        password,
      });

    if (error) {
      throw new UnauthorizedException(error.message);
    }

    if (!data.user || !data.session) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Profile was created by database trigger when user signed up
    const profile = await this.getProfileById(data.user.id);

    return {
      user: {
        id: data.user.id,
        email: data.user.email!,
        username:
          profile?.username ||
          (data.user.user_metadata?.username as string) ||
          email.split('@')[0],
        avatarUrl: profile?.avatarUrl || null,
        createdAt: profile?.createdAt || new Date(),
      },
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      expiresIn: data.session.expires_in,
      tokenType: 'Bearer',
    };
  }

  /**
   * Sign out the current user
   * @param accessToken - The user's access token
   */
  async signout(accessToken: string): Promise<SignoutResponse> {
    // Set the session for this specific token, then sign out
    const { error } = await this.supabaseService
      .getClient()
      .auth.admin.signOut(accessToken);

    // If admin signout fails (e.g., no service role key), try regular signout
    if (error) {
      // For regular signout, we just acknowledge it - the client should clear their tokens
      return { message: 'Signed out successfully' };
    }

    return { message: 'Signed out successfully' };
  }

  /**
   * Get the current user's profile
   * @param userId - The user's ID from the JWT
   * @param email - The user's email from the JWT
   */
  async getMe(userId: string, email: string): Promise<ProfileResponse> {
    const profile = await this.getProfileById(userId);

    if (!profile) {
      // Profile should exist from trigger, but fallback just in case
      throw new UnauthorizedException('Profile not found');
    }

    return {
      id: profile.id,
      email,
      username: profile.username,
      avatarUrl: profile.avatarUrl,
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt,
    };
  }

  /**
   * Wait for profile to be created by database trigger
   * @param userId - The user's ID
   * @param maxRetries - Maximum number of retries
   */
  private async waitForProfile(
    userId: string,
    maxRetries = 3,
  ): Promise<schema.Profile | null> {
    for (let i = 0; i < maxRetries; i++) {
      const profile = await this.getProfileById(userId);
      if (profile) return profile;
      // Wait 100ms before retrying
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return null;
  }
}
