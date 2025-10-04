import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, Like } from 'typeorm';
import { Article } from '../domain/article.entity';
import { ArticleStatus } from '../domain/article-status.enum';
import {
  ArticleRepositoryPort,
  ArticleFilterOptions,
  ArticleSortOption,
} from './article.repository.port';

/**
 * TypeORM implementation of article repository
 * Provides data access layer for articles with advanced querying capabilities
 */
@Injectable()
export class ArticleRepository implements ArticleRepositoryPort {
  constructor(
    @InjectRepository(Article)
    private readonly repository: Repository<Article>,
  ) {}

  async create(article: Partial<Article>): Promise<Article> {
    const newArticle = this.repository.create(article);
    return this.repository.save(newArticle);
  }

  async findById(id: string): Promise<Article | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['category', 'author', 'tags', 'featuredImage'],
    });
  }

  async findBySlug(slug: string): Promise<Article | null> {
    return this.repository.findOne({
      where: { slug },
      relations: ['category', 'author', 'tags', 'featuredImage'],
    });
  }

  async findAll(
    filters?: ArticleFilterOptions,
    sort: ArticleSortOption = ArticleSortOption.NEWEST,
    page: number = 1,
    limit: number = 10,
  ): Promise<[Article[], number]> {
    const skip = (page - 1) * limit;

    // Build query
    const queryBuilder = this.repository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.category', 'category')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.tags', 'tags')
      .leftJoinAndSelect('article.featuredImage', 'featuredImage');

    // Apply filters
    if (filters) {
      if (filters.status) {
        queryBuilder.andWhere('article.status = :status', {
          status: filters.status,
        });
      }

      if (filters.categoryId) {
        queryBuilder.andWhere('article.categoryId = :categoryId', {
          categoryId: filters.categoryId,
        });
      }

      if (filters.authorId) {
        queryBuilder.andWhere('article.authorId = :authorId', {
          authorId: filters.authorId,
        });
      }

      if (filters.tagId) {
        queryBuilder.andWhere('tags.id = :tagId', { tagId: filters.tagId });
      }

      if (filters.search) {
        queryBuilder.andWhere(
          '(article.title ILIKE :search OR article.content ILIKE :search)',
          { search: `%${filters.search}%` },
        );
      }
    }

    // Apply sorting
    switch (sort) {
      case ArticleSortOption.OLDEST:
        queryBuilder.orderBy('article.publishedAt', 'ASC');
        break;
      case ArticleSortOption.POPULAR:
        queryBuilder.orderBy('article.viewCount', 'DESC');
        break;
      case ArticleSortOption.NEWEST:
      default:
        queryBuilder.orderBy('article.publishedAt', 'DESC');
        break;
    }

    // Apply pagination
    queryBuilder.skip(skip).take(limit);

    return queryBuilder.getManyAndCount();
  }

  async findPublished(
    page: number = 1,
    limit: number = 10,
  ): Promise<[Article[], number]> {
    return this.findAll(
      { status: ArticleStatus.PUBLISHED },
      ArticleSortOption.NEWEST,
      page,
      limit,
    );
  }

  async findByCategory(
    categoryId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<[Article[], number]> {
    return this.findAll(
      { categoryId, status: ArticleStatus.PUBLISHED },
      ArticleSortOption.NEWEST,
      page,
      limit,
    );
  }

  async findByTag(
    tagId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<[Article[], number]> {
    return this.findAll(
      { tagId, status: ArticleStatus.PUBLISHED },
      ArticleSortOption.NEWEST,
      page,
      limit,
    );
  }

  async findByAuthor(
    authorId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<[Article[], number]> {
    return this.findAll({ authorId }, ArticleSortOption.NEWEST, page, limit);
  }

  async search(
    query: string,
    filters?: ArticleFilterOptions,
    page: number = 1,
    limit: number = 10,
  ): Promise<[Article[], number]> {
    return this.findAll(
      { ...filters, search: query },
      ArticleSortOption.NEWEST,
      page,
      limit,
    );
  }

  async update(id: string, article: Partial<Article>): Promise<Article> {
    await this.repository.update(id, article);
    const updatedArticle = await this.findById(id);
    if (!updatedArticle) {
      throw new Error(`Article with ID ${id} not found after update`);
    }
    return updatedArticle;
  }

  async delete(id: string): Promise<void> {
    await this.repository.softDelete(id);
  }

  async incrementViewCount(id: string): Promise<void> {
    await this.repository.increment({ id }, 'viewCount', 1);
  }

  async slugExists(slug: string, excludeId?: string): Promise<boolean> {
    const where = excludeId ? { slug, id: Not(excludeId) } : { slug };
    const count = await this.repository.count({ where });
    return count > 0;
  }

  async findSlugsStartingWith(baseSlug: string): Promise<string[]> {
    const articles = await this.repository.find({
      where: {
        slug: Like(`${baseSlug}%`),
      },
      select: { slug: true },
    });

    return articles.map((article) => article.slug);
  }
}
