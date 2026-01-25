import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { CurrentUser } from './decorators';
import { SigninDto, SignupDto } from './dto';
import { SupabaseAuthGuard } from './guards';
import {
  AuthResponse,
  ProfileResponse,
  SignoutResponse,
  SignupResponse,
} from './responses';

interface AuthenticatedUser {
  id: string;
  email: string;
  username: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Register a new user
   * POST /auth/signup
   */
  @Post('signup')
  async signup(@Body() signupDto: SignupDto): Promise<SignupResponse> {
    return this.authService.signup(signupDto);
  }

  /**
   * Sign in an existing user
   * POST /auth/signin
   */
  @Post('signin')
  @HttpCode(HttpStatus.OK)
  async signin(@Body() signinDto: SigninDto): Promise<AuthResponse> {
    return this.authService.signin(signinDto);
  }

  /**
   * Sign out the current user
   * POST /auth/signout
   */
  @Post('signout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(SupabaseAuthGuard)
  async signout(
    @Headers('authorization') authHeader: string,
  ): Promise<SignoutResponse> {
    const token = authHeader?.replace('Bearer ', '');
    return this.authService.signout(token);
  }

  /**
   * Get current user's profile
   * GET /auth/me
   */
  @Get('me')
  @UseGuards(SupabaseAuthGuard)
  async getMe(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<ProfileResponse> {
    return this.authService.getMe(user.id, user.email);
  }
}
