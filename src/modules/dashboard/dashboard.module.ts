import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Article } from '../article/domain/article.entity';
import { Category } from '../category/domain/category.entity';
import { Tag } from '../tag/domain/tag.entity';
import { User } from '../user/domain/user.entity';

/**
 * Dashboard Module
 * Provides admin dashboard functionality with comprehensive statistics
 * Aggregates data from Article, Category, Tag, and User modules
 */
@Module({
  imports: [TypeOrmModule.forFeature([Article, Category, Tag, User])],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
