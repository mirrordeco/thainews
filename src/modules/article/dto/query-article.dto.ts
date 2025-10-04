import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsEnum, IsUUID, IsString } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { ArticleStatus } from '../domain/article-status.enum';
import { ArticleSortOption } from '../infrastructure/article.repository.port';

/**
 * DTO for querying articles with filters and pagination
 */
export class QueryArticleDto extends PaginationDto {
  @ApiPropertyOptional({
    description: 'Filter by article status',
    enum: ArticleStatus,
    example: ArticleStatus.PUBLISHED,
  })
  @IsEnum(ArticleStatus)
  @IsOptional()
  status?: ArticleStatus;

  @ApiPropertyOptional({
    description: 'Filter by category UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsOptional()
  categoryId?: string;

  @ApiPropertyOptional({
    description: 'Filter by tag UUID',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  @IsUUID()
  @IsOptional()
  tagId?: string;

  @ApiPropertyOptional({
    description: 'Filter by author UUID',
    example: '123e4567-e89b-12d3-a456-426614174002',
  })
  @IsUUID()
  @IsOptional()
  authorId?: string;

  @ApiPropertyOptional({
    description: 'Search query for title and content',
    example: 'technology news',
  })
  @IsString()
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({
    description: 'Sort option',
    enum: ArticleSortOption,
    example: ArticleSortOption.NEWEST,
    default: ArticleSortOption.NEWEST,
  })
  @IsEnum(ArticleSortOption)
  @IsOptional()
  sort?: ArticleSortOption = ArticleSortOption.NEWEST;
}
