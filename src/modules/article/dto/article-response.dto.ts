import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { ArticleStatus } from '../domain/article-status.enum';

/**
 * Simplified user response for article author
 * Excludes sensitive information like password
 */
export class ArticleAuthorDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;

  @ApiPropertyOptional()
  firstName?: string;

  @ApiPropertyOptional()
  lastName?: string;

  @ApiPropertyOptional()
  photo?: string;

  @Exclude()
  password: string;

  @Exclude()
  hash?: string;
}

/**
 * Category response for article
 */
export class ArticleCategoryDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  slug: string;

  @ApiPropertyOptional()
  description?: string;
}

/**
 * Tag response for article
 */
export class ArticleTagDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  slug: string;
}

/**
 * File response for featured image
 */
export class ArticleFileDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  originalName: string;

  @ApiProperty()
  filename: string;

  @ApiProperty()
  url: string;

  @ApiProperty()
  mimeType: string;
}

/**
 * Full article response DTO
 * Includes all article fields with nested relations
 */
export class ArticleResponseDto {
  @ApiProperty({
    description: 'Article UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Article title',
    example: 'Breaking News: Technology Advancement',
  })
  title: string;

  @ApiProperty({
    description: 'URL-friendly slug',
    example: 'breaking-news-technology-advancement',
  })
  slug: string;

  @ApiProperty({
    description: 'Full article content',
    example: 'This is the full article content...',
  })
  content: string;

  @ApiPropertyOptional({
    description: 'Article excerpt',
    example: 'A brief summary of the article',
  })
  excerpt?: string;

  @ApiPropertyOptional({
    description: 'Featured image',
    type: ArticleFileDto,
  })
  @Type(() => ArticleFileDto)
  featuredImage?: ArticleFileDto;

  @ApiProperty({
    description: 'Article category',
    type: ArticleCategoryDto,
  })
  @Type(() => ArticleCategoryDto)
  category: ArticleCategoryDto;

  @ApiProperty({
    description: 'Article author',
    type: ArticleAuthorDto,
  })
  @Type(() => ArticleAuthorDto)
  author: ArticleAuthorDto;

  @ApiProperty({
    description: 'Article status',
    enum: ArticleStatus,
    example: ArticleStatus.PUBLISHED,
  })
  status: ArticleStatus;

  @ApiPropertyOptional({
    description: 'Publication date',
    example: '2025-10-02T10:30:00Z',
  })
  publishedAt?: Date;

  @ApiProperty({
    description: 'View count',
    example: 150,
  })
  viewCount: number;

  @ApiProperty({
    description: 'Article tags',
    type: [ArticleTagDto],
  })
  @Type(() => ArticleTagDto)
  tags: ArticleTagDto[];

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2025-10-01T08:00:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2025-10-02T09:00:00Z',
  })
  updatedAt: Date;
}

/**
 * Simplified article response for list views
 * Excludes full content to reduce payload size
 */
export class SimplifiedArticleResponseDto extends OmitType(ArticleResponseDto, [
  'content',
] as const) {
  @Expose()
  @ApiProperty({
    description: 'Article UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @Expose()
  @ApiProperty({
    description: 'Article title',
    example: 'Breaking News: Technology Advancement',
  })
  title: string;

  @Expose()
  @ApiProperty({
    description: 'URL-friendly slug',
    example: 'breaking-news-technology-advancement',
  })
  slug: string;

  @Expose()
  @ApiPropertyOptional({
    description: 'Article excerpt',
    example: 'A brief summary of the article',
  })
  excerpt?: string;

  @Expose()
  @ApiPropertyOptional({
    description: 'Featured image',
    type: ArticleFileDto,
  })
  @Type(() => ArticleFileDto)
  featuredImage?: ArticleFileDto;

  @Expose()
  @ApiProperty({
    description: 'Article category',
    type: ArticleCategoryDto,
  })
  @Type(() => ArticleCategoryDto)
  category: ArticleCategoryDto;

  @Expose()
  @ApiProperty({
    description: 'Article author',
    type: ArticleAuthorDto,
  })
  @Type(() => ArticleAuthorDto)
  author: ArticleAuthorDto;

  @Expose()
  @ApiProperty({
    description: 'Article status',
    enum: ArticleStatus,
    example: ArticleStatus.PUBLISHED,
  })
  status: ArticleStatus;

  @Expose()
  @ApiPropertyOptional({
    description: 'Publication date',
    example: '2025-10-02T10:30:00Z',
  })
  publishedAt?: Date;

  @Expose()
  @ApiProperty({
    description: 'View count',
    example: 150,
  })
  viewCount: number;

  @Expose()
  @ApiProperty({
    description: 'Article tags',
    type: [ArticleTagDto],
  })
  @Type(() => ArticleTagDto)
  tags: ArticleTagDto[];
}
