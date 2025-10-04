import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { Article } from './domain/article.entity';
import { ArticleStatus } from './domain/article-status.enum';
import type { ArticleRepositoryPort } from './infrastructure/article.repository.port';
import { ArticleSortOption } from './infrastructure/article.repository.port';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { QueryArticleDto } from './dto/query-article.dto';
import { generateSlug, generateUniqueSlug } from '../../utils/slug.util';
import { CategoryService } from '../category/category.service';
import { TagService } from '../tag/tag.service';

/**
 * Article Service
 * Handles business logic for article management
 * Implements complex operations including publishing workflow, permissions, and search
 */
@Injectable()
export class ArticleService {
  constructor(
    @Inject('ArticleRepositoryPort')
    private readonly articleRepository: ArticleRepositoryPort,
    private readonly categoryService: CategoryService,
    private readonly tagService: TagService,
  ) {}

  /**
   * Create a new article
   * Generates unique slug from title and processes tags
   *
   * @param dto - Article creation data
   * @param authorId - ID of the user creating the article
   * @returns Created article
   * @throws BadRequestException if title is invalid or category not found
   */
  async create(dto: CreateArticleDto, authorId: string): Promise<Article> {
    // Validate category exists
    await this.categoryService.findById(dto.categoryId);

    // Generate slug from title
    const baseSlug = generateSlug(dto.title);
    if (!baseSlug) {
      throw new BadRequestException('Title must contain valid characters');
    }

    // Check if slug exists and make it unique if needed
    const existingSlugs =
      await this.articleRepository.findSlugsStartingWith(baseSlug);
    const uniqueSlug = generateUniqueSlug(baseSlug, existingSlugs);

    // Process tags (find or create)
    const tags = dto.tags ? await this.tagService.findOrCreate(dto.tags) : [];

    // Create article
    const article = await this.articleRepository.create({
      title: dto.title,
      slug: uniqueSlug,
      content: dto.content,
      excerpt: dto.excerpt,
      categoryId: dto.categoryId,
      featuredImageId: dto.featuredImageId,
      authorId,
      status: dto.status || ArticleStatus.DRAFT,
      tags,
      viewCount: 0,
    });

    return article;
  }

  /**
   * Find all articles with filtering, sorting, and pagination
   *
   * @param query - Query parameters including filters and pagination
   * @returns Tuple of [articles, total count]
   */
  async findAll(query: QueryArticleDto): Promise<[Article[], number]> {
    const { page, limit, sort, ...filters } = query;

    return this.articleRepository.findAll(
      filters,
      sort || ArticleSortOption.NEWEST,
      page,
      limit,
    );
  }

  /**
   * Find article by ID
   * Optionally increment view count
   *
   * @param id - Article UUID
   * @param incrementView - Whether to increment view count (default: false)
   * @returns Article
   * @throws NotFoundException if article not found
   */
  async findById(id: string, incrementView: boolean = false): Promise<Article> {
    const article = await this.articleRepository.findById(id);

    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    // Increment view count if requested
    if (incrementView) {
      await this.articleRepository.incrementViewCount(id);
      article.viewCount += 1; // Update local object
    }

    return article;
  }

  /**
   * Find article by slug
   * Optionally increment view count
   *
   * @param slug - URL-friendly slug
   * @param incrementView - Whether to increment view count (default: false)
   * @returns Article
   * @throws NotFoundException if article not found
   */
  async findBySlug(
    slug: string,
    incrementView: boolean = false,
  ): Promise<Article> {
    const article = await this.articleRepository.findBySlug(slug);

    if (!article) {
      throw new NotFoundException(`Article with slug "${slug}" not found`);
    }

    // Increment view count if requested
    if (incrementView) {
      await this.articleRepository.incrementViewCount(article.id);
      article.viewCount += 1; // Update local object
    }

    return article;
  }

  /**
   * Update article
   * Checks permissions: author can edit own articles, admin can edit all
   *
   * @param id - Article UUID
   * @param dto - Update data
   * @param userId - ID of user performing update
   * @param isAdmin - Whether user has admin role
   * @returns Updated article
   * @throws NotFoundException if article not found
   * @throws ForbiddenException if user doesn't have permission
   * @throws BadRequestException if title is invalid or category not found
   */
  async update(
    id: string,
    dto: UpdateArticleDto,
    userId: string,
    isAdmin: boolean = false,
  ): Promise<Article> {
    // Check if article exists
    const existingArticle = await this.articleRepository.findById(id);
    if (!existingArticle) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    // Check permissions
    if (!isAdmin && existingArticle.authorId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to edit this article',
      );
    }

    // Validate category if changed
    if (dto.categoryId && dto.categoryId !== existingArticle.categoryId) {
      await this.categoryService.findById(dto.categoryId);
    }

    // Generate new slug if title changed
    let slug = existingArticle.slug;
    if (dto.title && dto.title !== existingArticle.title) {
      const baseSlug = generateSlug(dto.title);
      if (!baseSlug) {
        throw new BadRequestException('Title must contain valid characters');
      }

      const existingSlugs =
        await this.articleRepository.findSlugsStartingWith(baseSlug);
      slug = generateUniqueSlug(
        baseSlug,
        existingSlugs.filter((s) => s !== existingArticle.slug),
      );
    }

    // Process tags if provided
    let tags = existingArticle.tags;
    if (dto.tags) {
      tags = await this.tagService.findOrCreate(dto.tags);
    }

    // Update article
    return this.articleRepository.update(id, {
      ...dto,
      slug,
      tags,
    });
  }

  /**
   * Delete article (soft delete)
   * Checks permissions: author can delete own articles, admin can delete all
   *
   * @param id - Article UUID
   * @param userId - ID of user performing deletion
   * @param isAdmin - Whether user has admin role
   * @throws NotFoundException if article not found
   * @throws ForbiddenException if user doesn't have permission
   */
  async delete(
    id: string,
    userId: string,
    isAdmin: boolean = false,
  ): Promise<void> {
    const article = await this.articleRepository.findById(id);

    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    // Check permissions
    if (!isAdmin && article.authorId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to delete this article',
      );
    }

    await this.articleRepository.delete(id);
  }

  /**
   * Publish article
   * Changes status to published and sets publishedAt timestamp
   *
   * @param id - Article UUID
   * @param userId - ID of user performing action
   * @param isAdmin - Whether user has admin role
   * @returns Updated article
   * @throws NotFoundException if article not found
   * @throws ForbiddenException if user doesn't have permission
   */
  async publish(
    id: string,
    userId: string,
    isAdmin: boolean = false,
  ): Promise<Article> {
    const article = await this.articleRepository.findById(id);

    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    // Check permissions
    if (!isAdmin && article.authorId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to publish this article',
      );
    }

    // Update status and set publishedAt if not already set
    return this.articleRepository.update(id, {
      status: ArticleStatus.PUBLISHED,
      publishedAt: article.publishedAt || new Date(),
    });
  }

  /**
   * Unpublish article
   * Changes status back to draft
   *
   * @param id - Article UUID
   * @param userId - ID of user performing action
   * @param isAdmin - Whether user has admin role
   * @returns Updated article
   * @throws NotFoundException if article not found
   * @throws ForbiddenException if user doesn't have permission
   */
  async unpublish(
    id: string,
    userId: string,
    isAdmin: boolean = false,
  ): Promise<Article> {
    const article = await this.articleRepository.findById(id);

    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    // Check permissions
    if (!isAdmin && article.authorId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to unpublish this article',
      );
    }

    return this.articleRepository.update(id, {
      status: ArticleStatus.DRAFT,
    });
  }

  /**
   * Archive article
   * Changes status to archived (hidden from public but retained)
   *
   * @param id - Article UUID
   * @param userId - ID of user performing action
   * @param isAdmin - Whether user has admin role
   * @returns Updated article
   * @throws NotFoundException if article not found
   * @throws ForbiddenException if user doesn't have permission
   */
  async archive(
    id: string,
    userId: string,
    isAdmin: boolean = false,
  ): Promise<Article> {
    const article = await this.articleRepository.findById(id);

    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    // Check permissions
    if (!isAdmin && article.authorId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to archive this article',
      );
    }

    return this.articleRepository.update(id, {
      status: ArticleStatus.ARCHIVED,
    });
  }

  /**
   * Full-text search on articles
   * Searches title and content fields
   *
   * @param query - Search query string
   * @param filters - Optional filter criteria
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 10)
   * @returns Tuple of [articles, total count]
   */
  async search(
    query: string,
    filters?: QueryArticleDto,
    page: number = 1,
    limit: number = 10,
  ): Promise<[Article[], number]> {
    if (!query || query.trim().length === 0) {
      return [[], 0];
    }

    return this.articleRepository.search(query.trim(), filters, page, limit);
  }

  /**
   * Find published articles only
   * Public-facing method for displaying articles
   *
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 10)
   * @returns Tuple of [articles, total count]
   */
  async findPublished(
    page: number = 1,
    limit: number = 10,
  ): Promise<[Article[], number]> {
    return this.articleRepository.findPublished(page, limit);
  }

  /**
   * Find articles by category
   *
   * @param categoryId - Category UUID
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 10)
   * @returns Tuple of [articles, total count]
   */
  async findByCategory(
    categoryId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<[Article[], number]> {
    // Validate category exists
    await this.categoryService.findById(categoryId);

    return this.articleRepository.findByCategory(categoryId, page, limit);
  }

  /**
   * Find articles by tag
   *
   * @param tagId - Tag UUID
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 10)
   * @returns Tuple of [articles, total count]
   */
  async findByTag(
    tagId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<[Article[], number]> {
    // Validate tag exists
    await this.tagService.findById(tagId);

    return this.articleRepository.findByTag(tagId, page, limit);
  }

  /**
   * Find articles by author
   *
   * @param authorId - User UUID
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 10)
   * @returns Tuple of [articles, total count]
   */
  async findByAuthor(
    authorId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<[Article[], number]> {
    return this.articleRepository.findByAuthor(authorId, page, limit);
  }
}
