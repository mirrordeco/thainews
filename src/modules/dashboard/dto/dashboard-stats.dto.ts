import { ApiProperty } from '@nestjs/swagger';

/**
 * Article statistics by status
 */
export class ArticleStatsDto {
  @ApiProperty({
    description: 'Total number of draft articles',
    example: 15,
    type: Number,
  })
  draft: number;

  @ApiProperty({
    description: 'Total number of published articles',
    example: 42,
    type: Number,
  })
  published: number;

  @ApiProperty({
    description: 'Total number of archived articles',
    example: 8,
    type: Number,
  })
  archived: number;

  @ApiProperty({
    description: 'Total number of all articles',
    example: 65,
    type: Number,
  })
  total: number;
}

/**
 * Category statistics with article count
 */
export class CategoryStatsDto {
  @ApiProperty({
    description: 'Category ID',
    example: '12345678-90ab-cdef-1234-567890abcdef',
    type: String,
  })
  id: string;

  @ApiProperty({
    description: 'Category name',
    example: 'Technology',
    type: String,
  })
  name: string;

  @ApiProperty({
    description: 'Number of articles in this category',
    example: 25,
    type: Number,
  })
  articleCount: number;
}

/**
 * Popular article with view count
 */
export class PopularArticleDto {
  @ApiProperty({
    description: 'Article ID',
    example: '12345678-90ab-cdef-1234-567890abcdef',
    type: String,
  })
  id: string;

  @ApiProperty({
    description: 'Article title',
    example: 'Top 10 Programming Languages in 2024',
    type: String,
  })
  title: string;

  @ApiProperty({
    description: 'Article slug',
    example: 'top-10-programming-languages-2024',
    type: String,
  })
  slug: string;

  @ApiProperty({
    description: 'View count',
    example: 1250,
    type: Number,
  })
  viewCount: number;

  @ApiProperty({
    description: 'Category name',
    example: 'Technology',
    type: String,
  })
  categoryName: string;
}

/**
 * Recent article information
 */
export class RecentArticleDto {
  @ApiProperty({
    description: 'Article ID',
    example: '12345678-90ab-cdef-1234-567890abcdef',
    type: String,
  })
  id: string;

  @ApiProperty({
    description: 'Article title',
    example: 'Getting Started with NestJS',
    type: String,
  })
  title: string;

  @ApiProperty({
    description: 'Article slug',
    example: 'getting-started-with-nestjs',
    type: String,
  })
  slug: string;

  @ApiProperty({
    description: 'Article status',
    example: 'published',
    type: String,
  })
  status: string;

  @ApiProperty({
    description: 'Author name',
    example: 'John Doe',
    type: String,
  })
  authorName: string;

  @ApiProperty({
    description: 'Creation date',
    example: '2024-01-15T10:30:00.000Z',
    type: String,
  })
  createdAt: Date;
}

/**
 * User statistics
 */
export class UserStatsDto {
  @ApiProperty({
    description: 'Total number of users',
    example: 150,
    type: Number,
  })
  total: number;

  @ApiProperty({
    description: 'Number of active users',
    example: 142,
    type: Number,
  })
  active: number;

  @ApiProperty({
    description: 'Number of inactive users',
    example: 8,
    type: Number,
  })
  inactive: number;

  @ApiProperty({
    description: 'Number of admin users',
    example: 2,
    type: Number,
  })
  admins: number;

  @ApiProperty({
    description: 'Number of editor users',
    example: 10,
    type: Number,
  })
  editors: number;

  @ApiProperty({
    description: 'Number of viewer users',
    example: 138,
    type: Number,
  })
  viewers: number;
}

/**
 * Period statistics (week/month)
 */
export class PeriodStatsDto {
  @ApiProperty({
    description: 'Articles published this week',
    example: 5,
    type: Number,
  })
  thisWeek: number;

  @ApiProperty({
    description: 'Articles published this month',
    example: 18,
    type: Number,
  })
  thisMonth: number;
}

/**
 * Comprehensive dashboard statistics
 */
export class DashboardStatsDto {
  @ApiProperty({
    description: 'Article statistics by status',
    type: ArticleStatsDto,
  })
  articles: ArticleStatsDto;

  @ApiProperty({
    description: 'Total number of categories',
    example: 12,
    type: Number,
  })
  totalCategories: number;

  @ApiProperty({
    description: 'Total number of tags',
    example: 45,
    type: Number,
  })
  totalTags: number;

  @ApiProperty({
    description: 'User statistics',
    type: UserStatsDto,
  })
  users: UserStatsDto;

  @ApiProperty({
    description: 'Top categories by article count (limit 10)',
    type: [CategoryStatsDto],
  })
  topCategories: CategoryStatsDto[];

  @ApiProperty({
    description: 'Most popular articles by view count (limit 10)',
    type: [PopularArticleDto],
  })
  popularArticles: PopularArticleDto[];

  @ApiProperty({
    description: 'Recently created articles (limit 10)',
    type: [RecentArticleDto],
  })
  recentArticles: RecentArticleDto[];

  @ApiProperty({
    description: 'Publication statistics by period',
    type: PeriodStatsDto,
  })
  periodStats: PeriodStatsDto;
}
