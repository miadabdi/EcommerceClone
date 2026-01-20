import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsPositive, Max, Min } from 'class-validator';

/**
 * Pagination constants
 */
export const PAGINATION_DEFAULTS = {
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
} as const;

/**
 * Base DTO for paginated queries
 */
export class PaginationQueryDto {
  @ApiPropertyOptional({
    description: `Number of items per page (default: ${PAGINATION_DEFAULTS.DEFAULT_LIMIT}, max: ${PAGINATION_DEFAULTS.MAX_LIMIT})`,
    default: PAGINATION_DEFAULTS.DEFAULT_LIMIT,
    maximum: PAGINATION_DEFAULTS.MAX_LIMIT,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit must be an integer' })
  @IsPositive({ message: 'limit must be a positive number' })
  @Max(PAGINATION_DEFAULTS.MAX_LIMIT, {
    message: `limit must not exceed ${PAGINATION_DEFAULTS.MAX_LIMIT}`,
  })
  limit: number = PAGINATION_DEFAULTS.DEFAULT_LIMIT;

  @ApiPropertyOptional({
    description: 'Number of items to skip (default: 0)',
    default: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'offset must be an integer' })
  @Min(0, { message: 'offset must be at least 0' })
  offset: number = 0;
}
