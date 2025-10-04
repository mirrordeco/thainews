import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from './domain/category.entity';
import { CategoryController } from './category.controller';
import { CategoryService } from './category.service';
import { CategoryRepository } from './infrastructure/category.typeorm.repository';

/**
 * Category Module
 * Provides category management functionality
 * Following Hexagonal Architecture with clear separation of concerns
 */
@Module({
  imports: [
    // Register Category entity with TypeORM
    TypeOrmModule.forFeature([Category]),
  ],
  controllers: [CategoryController],
  providers: [
    CategoryService,
    // Bind repository port to TypeORM implementation
    {
      provide: 'CategoryRepositoryPort',
      useClass: CategoryRepository,
    },
  ],
  exports: [
    CategoryService,
    // Export repository port for use in other modules
    'CategoryRepositoryPort',
  ],
})
export class CategoryModule {}
