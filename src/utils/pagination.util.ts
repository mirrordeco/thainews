import { PaginationDto, PaginationMetaDto } from '../common/dto/pagination.dto';

/**
 * Calculate pagination metadata
 */
export function getPaginationMeta(
  pagination: PaginationDto,
  totalItems: number,
): PaginationMetaDto {
  const { page = 1, limit = 10 } = pagination;
  const totalPages = Math.ceil(totalItems / limit);

  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}

/**
 * Calculate skip value for database query
 */
export function getSkip(page: number = 1, limit: number = 10): number {
  return (page - 1) * limit;
}
