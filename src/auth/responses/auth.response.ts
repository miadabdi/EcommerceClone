export class UserResponse {
  id: string;
  email: string;
  username: string;
  avatarUrl: string | null;
  createdAt: Date;
}

export class AuthResponse {
  user: UserResponse;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
}

export class SignupResponse extends AuthResponse {
  message: string;
}

export class ProfileResponse {
  id: string;
  email: string;
  username: string;
  avatarUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class SignoutResponse {
  message: string;
}
