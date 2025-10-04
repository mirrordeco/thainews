import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Article } from './domain/article.entity';
import { ArticleController } from './article.controller';
import { ArticleService } from './article.service';
import { ArticleRepository } from './infrastructure/article.typeorm.repository';
import { CategoryModule } from '../category/category.module';
import { TagModule } from '../tag/tag.module';
import { FileModule } from '../file/file.module';

/**
 * Article Module
 * Provides article management functionality
 * Following Hexagonal Architecture with clear separation of concerns
 *
 * Dependencies:
 * - CategoryModule: For category validation
 * - TagModule: For tag processing (find or create)
 * - FileModule: For featured image support
 */
@Module({
  imports: [
    // Register Article entity with TypeORM
    TypeOrmModule.forFeature([Article]),
    // Import dependent modules
    CategoryModule,
    TagModule,
    FileModule,
  ],
  controllers: [ArticleController],
  providers: [
    ArticleService,
    // Bind repository port to TypeORM implementation
    {
      provide: 'ArticleRepositoryPort',
      useClass: ArticleRepository,
    },
  ],
  exports: [
    ArticleService,
    // Export repository port for use in other modules
    'ArticleRepositoryPort',
  ],
})
export class ArticleModule {}
