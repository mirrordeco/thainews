import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article } from '../article/domain/article.entity';
import { ArticleStatus } from '../article/domain/article-status.enum';
import { Category } from '../category/domain/category.entity';
import { Tag } from '../tag/domain/tag.entity';
import { User } from '../user/domain/user.entity';
import { RoleEnum } from '../user/domain/role.entity';
import { StatusEnum } from '../user/domain/status.entity';
import {
  DashboardStatsDto,
  ArticleStatsDto,
  CategoryStatsDto,
  PopularArticleDto,
  RecentArticleDto,
  UserStatsDto,
  PeriodStatsDto,
} from './dto/dashboard-stats.dto';

/**
 * Dashboard Service
 * Provides comprehensive statistics for the admin dashboard
 * Aggregates data from multiple modules for dashboard display
 */
@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Article)
    private readonly articleRepository: Repository<Article>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(Tag)
    private readonly tagRepository: Repository<Tag>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * Get comprehensive dashboard statistics
   * Aggregates data from all modules to provide a complete dashboard overview
   *
   * @returns Dashboard statistics including articles, users, categories, tags, and trends
   */
  async getStatistics(): Promise<DashboardStatsDto> {
    // Execute all queries in parallel for better performance
    const [
      articleStats,
      totalCategories,
      totalTags,
      userStats,
      topCategories,
      popularArticles,
      recentArticles,
      periodStats,
    ] = await Promise.all([
      this.getArticleStats(),
      this.getTotalCategories(),
      this.getTotalTags(),
      this.getUserStats(),
      this.getTopCategories(),
      this.getPopularArticles(),
      this.getRecentArticles(),
      this.getPeriodStats(),
    ]);

    return {
      articles: articleStats,
      totalCategories,
      totalTags,
      users: userStats,
      topCategories,
      popularArticles,
      recentArticles,
      periodStats,
    };
  }

  /**
   * Get article statistics by status
   * Counts articles in each status (draft, published, archived)
   *
   * @returns Article statistics
   */
  private async getArticleStats(): Promise<ArticleStatsDto> {
    const [draft, published, archived, total] = await Promise.all([
      this.articleRepository.count({
        where: { status: ArticleStatus.DRAFT },
      }),
      this.articleRepository.count({
        where: { status: ArticleStatus.PUBLISHED },
      }),
      this.articleRepository.count({
        where: { status: ArticleStatus.ARCHIVED },
      }),
      this.articleRepository.count(),
    ]);

    return {
      draft,
      published,
      archived,
      total,
    };
  }

  /**
   * Get total number of categories
   *
   * @returns Total category count
   */
  private async getTotalCategories(): Promise<number> {
    return this.categoryRepository.count();
  }

  /**
   * Get total number of tags
   *
   * @returns Total tag count
   */
  private async getTotalTags(): Promise<number> {
    return this.tagRepository.count();
  }

  /**
   * Get user statistics
   * Counts users by status and role
   *
   * @returns User statistics
   */
  private async getUserStats(): Promise<UserStatsDto> {
    const [total, active, inactive, admins, editors, viewers] =
      await Promise.all([
        this.userRepository.count(),
        this.userRepository.count({
          where: { statusId: StatusEnum.ACTIVE },
        }),
        this.userRepository.count({
          where: { statusId: StatusEnum.INACTIVE },
        }),
        this.userRepository.count({
          where: { roleId: RoleEnum.ADMIN },
        }),
        this.userRepository.count({
          where: { roleId: RoleEnum.EDITOR },
        }),
        this.userRepository.count({
          where: { roleId: RoleEnum.VIEWER },
        }),
      ]);

    return {
      total,
      active,
      inactive,
      admins,
      editors,
      viewers,
    };
  }

  /**
   * Get top categories by article count
   * Returns categories with the most articles
   *
   * @returns Top 10 categories with article counts
   */
  private async getTopCategories(): Promise<CategoryStatsDto[]> {
    const result = await this.articleRepository
      .createQueryBuilder('article')
      .select('category.id', 'id')
      .addSelect('category.name', 'name')
      .addSelect('COUNT(article.id)', 'articleCount')
      .innerJoin('article.category', 'category')
      .groupBy('category.id')
      .addGroupBy('category.name')
      .orderBy('articleCount', 'DESC')
      .limit(10)
      .getRawMany();

    return result.map((row) => ({
      id: row.id,
      name: row.name,
      articleCount: parseInt(row.articleCount, 10),
    }));
  }

  /**
   * Get most popular articles by view count
   * Returns articles with the highest view counts
   *
   * @returns Top 10 popular articles
   */
  private async getPopularArticles(): Promise<PopularArticleDto[]> {
    const articles = await this.articleRepository.find({
      relations: ['category'],
      where: { status: ArticleStatus.PUBLISHED },
      order: { viewCount: 'DESC' },
      take: 10,
    });

    return articles.map((article) => ({
      id: article.id,
      title: article.title,
      slug: article.slug,
      viewCount: article.viewCount,
      categoryName: article.category?.name || 'Uncategorized',
    }));
  }

  /**
   * Get recently created articles
   * Returns the most recent articles regardless of status
   *
   * @returns Last 10 created articles
   */
  private async getRecentArticles(): Promise<RecentArticleDto[]> {
    const articles = await this.articleRepository.find({
      relations: ['author'],
      order: { createdAt: 'DESC' },
      take: 10,
    });

    return articles.map((article) => ({
      id: article.id,
      title: article.title,
      slug: article.slug,
      status: article.status,
      authorName: article.author?.fullName || 'Unknown',
      createdAt: article.createdAt,
    }));
  }

  /**
   * Get publication statistics by period
   * Counts articles published this week and this month
   *
   * @returns Period statistics
   */
  private async getPeriodStats(): Promise<PeriodStatsDto> {
    const now = new Date();

    // Start of this week (Monday)
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() + 1);
    startOfWeek.setHours(0, 0, 0, 0);

    // Start of this month
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [thisWeek, thisMonth] = await Promise.all([
      this.articleRepository
        .createQueryBuilder('article')
        .where('article.publishedAt >= :startOfWeek', { startOfWeek })
        .andWhere('article.status = :status', {
          status: ArticleStatus.PUBLISHED,
        })
        .getCount(),
      this.articleRepository
        .createQueryBuilder('article')
        .where('article.publishedAt >= :startOfMonth', { startOfMonth })
        .andWhere('article.status = :status', {
          status: ArticleStatus.PUBLISHED,
        })
        .getCount(),
    ]);

    return {
      thisWeek,
      thisMonth,
    };
  }
}
