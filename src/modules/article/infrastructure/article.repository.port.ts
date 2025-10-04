import { Article } from '../domain/article.entity';
import { ArticleStatus } from '../domain/article-status.enum';

/**
 * Filter options for article queries
 */
export interface ArticleFilterOptions {
  status?: ArticleStatus;
  categoryId?: string;
  tagId?: string;
  authorId?: string;
  search?: string;
}

/**
 * Sort options for article queries
 */
export enum ArticleSortOption {
  NEWEST = 'newest',
  OLDEST = 'oldest',
  POPULAR = 'popular',
}

/**
 * Article repository port (interface)
 * Defines contract for article data access
 * Following Hexagonal Architecture, this port is implemented by adapters
 */
export interface ArticleRepositoryPort {
  /**
   * Create a new article
   * @param article - Partial article data
   * @returns Created article with generated ID
   */
  create(article: Partial<Article>): Promise<Article>;

  /**
   * Find article by ID
   * @param id - Article UUID
   * @returns Article or null if not found
   */
  findById(id: string): Promise<Article | null>;

  /**
   * Find article by slug
   * @param slug - URL-friendly slug
   * @returns Article or null if not found
   */
  findBySlug(slug: string): Promise<Article | null>;

  /**
   * Find all articles with filtering, sorting, and pagination
   * @param filters - Optional filter criteria
   * @param sort - Sort option (default: newest)
   * @param page - Page number (1-indexed)
   * @param limit - Number of items per page
   * @returns Tuple of [articles, total count]
   */
  findAll(
    filters?: ArticleFilterOptions,
    sort?: ArticleSortOption,
    page?: number,
    limit?: number,
  ): Promise<[Article[], number]>;

  /**
   * Find only published articles
   * @param page - Page number (1-indexed)
   * @param limit - Number of items per page
   * @returns Tuple of [articles, total count]
   */
  findPublished(page?: number, limit?: number): Promise<[Article[], number]>;

  /**
   * Find articles by category
   * @param categoryId - Category UUID
   * @param page - Page number (1-indexed)
   * @param limit - Number of items per page
   * @returns Tuple of [articles, total count]
   */
  findByCategory(
    categoryId: string,
    page?: number,
    limit?: number,
  ): Promise<[Article[], number]>;

  /**
   * Find articles by tag
   * @param tagId - Tag UUID
   * @param page - Page number (1-indexed)
   * @param limit - Number of items per page
   * @returns Tuple of [articles, total count]
   */
  findByTag(
    tagId: string,
    page?: number,
    limit?: number,
  ): Promise<[Article[], number]>;

  /**
   * Find articles by author
   * @param authorId - User UUID
   * @param page - Page number (1-indexed)
   * @param limit - Number of items per page
   * @returns Tuple of [articles, total count]
   */
  findByAuthor(
    authorId: string,
    page?: number,
    limit?: number,
  ): Promise<[Article[], number]>;

  /**
   * Full-text search on title and content
   * @param query - Search query string
   * @param filters - Optional filter criteria
   * @param page - Page number (1-indexed)
   * @param limit - Number of items per page
   * @returns Tuple of [articles, total count]
   */
  search(
    query: string,
    filters?: ArticleFilterOptions,
    page?: number,
    limit?: number,
  ): Promise<[Article[], number]>;

  /**
   * Update article
   * @param id - Article UUID
   * @param article - Partial article data to update
   * @returns Updated article
   */
  update(id: string, article: Partial<Article>): Promise<Article>;

  /**
   * Soft delete article
   * @param id - Article UUID
   */
  delete(id: string): Promise<void>;

  /**
   * Increment view count for an article
   * @param id - Article UUID
   */
  incrementViewCount(id: string): Promise<void>;

  /**
   * Check if slug exists
   * @param slug - Slug to check
   * @param excludeId - Optional ID to exclude from check (for updates)
   * @returns True if slug exists
   */
  slugExists(slug: string, excludeId?: string): Promise<boolean>;

  /**
   * Find all slugs starting with a base slug
   * Useful for generating unique slugs
   * @param baseSlug - Base slug to search for
   * @returns Array of matching slugs
   */
  findSlugsStartingWith(baseSlug: string): Promise<string[]>;
}
