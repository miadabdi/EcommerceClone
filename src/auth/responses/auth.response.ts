import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * User data in auth responses
 */
export class UserResponseDto {
  @ApiProperty({
    description: 'User ID (UUID from Supabase)',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  id: string;

  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
  })
  email: string;

  @ApiPropertyOptional({
    description: 'URL to user avatar image',
    example: 'https://example.com/avatars/user.jpg',
    nullable: true,
  })
  avatarUrl: string | null;

  @ApiProperty({
    description: 'Account creation timestamp',
    example: '2026-01-25T10:30:00.000Z',
  })
  createdAt: Date;
}

/**
 * Response for signin endpoint
 */
export class AuthResponseDto {
  @ApiProperty({
    description: 'User information',
    type: UserResponseDto,
  })
  user: UserResponseDto;

  @ApiProperty({
    description: 'JWT access token for API authentication',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken: string;

  @ApiProperty({
    description: 'Refresh token for obtaining new access tokens',
    example: 'v1.refresh-token-string...',
  })
  refreshToken: string;

  @ApiProperty({
    description: 'Token expiration time in seconds',
    example: 3600,
  })
  expiresIn: number;

  @ApiProperty({
    description: 'Token type',
    example: 'Bearer',
  })
  tokenType: string;
}

/**
 * Response for signup endpoint
 */
export class SignupResponseDto extends AuthResponseDto {
  @ApiProperty({
    description: 'Success message',
    example: 'User registered successfully',
  })
  message: string;
}

/**
 * Response for get profile endpoint
 */
export class ProfileResponseDto {
  @ApiProperty({
    description: 'User ID (UUID from Supabase)',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  id: string;

  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
  })
  email: string;

  @ApiPropertyOptional({
    description: 'URL to user avatar image',
    example: 'https://example.com/avatars/user.jpg',
    nullable: true,
  })
  avatarUrl: string | null;

  @ApiProperty({
    description: 'Account creation timestamp',
    example: '2026-01-25T10:30:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last profile update timestamp',
    example: '2026-01-25T12:00:00.000Z',
  })
  updatedAt: Date;
}

/**
 * Response for signout endpoint
 */
export class SignoutResponseDto {
  @ApiProperty({
    description: 'Success message',
    example: 'Signed out successfully',
  })
  message: string;
}

// Aliases for backward compatibility
export {
  AuthResponseDto as AuthResponse,
  ProfileResponseDto as ProfileResponse,
  SignoutResponseDto as SignoutResponse,
  SignupResponseDto as SignupResponse,
  UserResponseDto as UserResponse,
};
