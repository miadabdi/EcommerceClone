import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthService } from '../auth/auth.service';
import type { CurrentUserPayload } from '../auth/decorators';
import { CurrentUser } from '../auth/decorators';
import { OptionalAuthGuard } from '../auth/guards';
import { CartService } from './cart.service';
import {
  AddToCartBodyDto,
  RemoveCartItemParamsDto,
  UpdateCartItemBodyDto,
  UpdateCartItemParamsDto,
} from './dto';
import { CartResponseDto } from './responses';

// Extend Express Request to include session
declare module 'express-session' {
  interface SessionData {
    cartSessionId: string;
  }
}

@ApiTags('Cart')
@Controller('cart')
@UseGuards(OptionalAuthGuard)
export class CartController {
  constructor(
    private readonly cartService: CartService,
    private readonly authService: AuthService,
  ) {}

  private getSessionId(req: Request): string {
    if (!req.session.cartSessionId) {
      req.session.cartSessionId = `guest_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    }
    return req.session.cartSessionId;
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get current cart (works for both authenticated users and guests)',
  })
  @ApiResponse({
    status: 200,
    description: 'Cart with items and computed subtotal',
    type: CartResponseDto,
  })
  async getCart(
    @Req() req: Request,
    @CurrentUser() user: CurrentUserPayload | null,
  ): Promise<CartResponseDto> {
    const sessionId = this.getSessionId(req);
    return this.cartService.getCart(user?.id, user ? undefined : sessionId);
  }

  @Post('items')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add item to cart' })
  @ApiResponse({
    status: 201,
    description: 'Item added to cart',
    type: CartResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Insufficient stock or invalid input',
  })
  @ApiResponse({ status: 404, description: 'Variant not found' })
  async addItem(
    @Req() req: Request,
    @Body() body: AddToCartBodyDto,
    @CurrentUser() user: CurrentUserPayload | null,
  ): Promise<CartResponseDto> {
    // Sync user profile if authenticated
    if (user) {
      await this.authService.syncUserProfile({
        id: user.id,
        email: user.email,
        username: user.username,
      });
    }

    const sessionId = this.getSessionId(req);
    return this.cartService.addItem(
      user?.id,
      user ? undefined : sessionId,
      body,
    );
  }

  @Patch('items/:itemId')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update cart item quantity' })
  @ApiParam({
    name: 'itemId',
    type: Number,
    description: 'Cart item ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Cart item updated',
    type: CartResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Insufficient stock or invalid input',
  })
  @ApiResponse({ status: 404, description: 'Cart item not found' })
  async updateQuantity(
    @Req() req: Request,
    @Param() params: UpdateCartItemParamsDto,
    @Body() body: UpdateCartItemBodyDto,
    @CurrentUser() user: CurrentUserPayload | null,
  ): Promise<CartResponseDto> {
    const sessionId = this.getSessionId(req);
    return this.cartService.updateItemQuantity(
      user?.id,
      user ? undefined : sessionId,
      params.itemId,
      body,
    );
  }

  @Delete('items/:itemId')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove item from cart' })
  @ApiParam({
    name: 'itemId',
    type: Number,
    description: 'Cart item ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Item removed from cart',
    type: CartResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid item ID' })
  @ApiResponse({ status: 404, description: 'Cart item not found' })
  async removeItem(
    @Req() req: Request,
    @Param() params: RemoveCartItemParamsDto,
    @CurrentUser() user: CurrentUserPayload | null,
  ): Promise<CartResponseDto> {
    const sessionId = this.getSessionId(req);
    return this.cartService.removeItem(
      user?.id,
      user ? undefined : sessionId,
      params.itemId,
    );
  }

  @Post('merge')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Merge guest cart into user cart (call after login)',
  })
  @ApiResponse({
    status: 200,
    description: 'Carts merged successfully',
    type: CartResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async mergeCart(
    @Req() req: Request,
    @CurrentUser() user: CurrentUserPayload | null,
  ): Promise<CartResponseDto> {
    if (!user) {
      throw new BadRequestException('Authentication required to merge carts');
    }

    // Sync user profile
    await this.authService.syncUserProfile({
      id: user.id,
      email: user.email,
      username: user.username,
    });

    const sessionId = req.session.cartSessionId;
    if (!sessionId) {
      // No guest cart, just return user's cart
      return this.cartService.getCart(user.id, undefined);
    }

    const result = await this.cartService.mergeGuestCart(sessionId, user.id);

    // Clear guest session ID after merge
    delete req.session.cartSessionId;

    return result;
  }
}
