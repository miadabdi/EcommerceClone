import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Request } from "express";
import { SupabaseService } from "../../supabase";

/**
 * OptionalAuthGuard - Allows unauthenticated requests but attaches user if token is present.
 * Useful for endpoints that work differently for guests vs authenticated users (e.g., cart).
 */
@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(private supabaseService: SupabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractTokenFromHeader(request);

    // Always allow the request, but try to attach user if token exists
    if (token) {
      try {
        const {
          data: { user },
          error,
        } = await this.supabaseService.getClient().auth.getUser(token);

        if (!error && user) {
          request["user"] = {
            id: user.id,
            email: user.email,
            username:
              (user.user_metadata?.username as string | undefined) ||
              user.email?.split("@")[0] ||
              "Anonymous",
          };
        }
      } catch {
        // Silently ignore auth errors for optional auth
      }
    }

    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(" ") ?? [];
    return type === "Bearer" ? token : undefined;
  }
}
