import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

/**
 * Query Tag DTO
 * Data transfer object for tag list/search query parameters
 */
export class QueryTagDto extends PaginationDto {
  /**
   * Search query for filtering tags by name
   * Optional, performs case-insensitive partial matching
   */
  @ApiPropertyOptional({
    description: 'Search query for filtering tags by name',
    example: 'type',
    type: String,
  })
  @IsString()
  @IsOptional()
  search?: string;
}
