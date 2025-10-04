import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, Not, Like } from 'typeorm';
import { Category } from '../domain/category.entity';
import { CategoryRepositoryPort } from './category.repository.port';

/**
 * TypeORM implementation of category repository
 * Provides data access layer for categories with support for hierarchical queries
 */
@Injectable()
export class CategoryRepository implements CategoryRepositoryPort {
  constructor(
    @InjectRepository(Category)
    private readonly repository: Repository<Category>,
  ) {}

  async create(category: Partial<Category>): Promise<Category> {
    const newCategory = this.repository.create(category);
    return this.repository.save(newCategory);
  }

  async findById(id: string): Promise<Category | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['parent', 'children'],
    });
  }

  async findBySlug(slug: string): Promise<Category | null> {
    return this.repository.findOne({
      where: { slug },
      relations: ['parent', 'children'],
    });
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    parentId?: string | null,
  ): Promise<[Category[], number]> {
    const skip = (page - 1) * limit;

    // Build where clause based on parentId filter
    const where =
      parentId === undefined
        ? {} // No filter - get all categories
        : parentId === null
          ? { parentId: IsNull() } // Get only root categories
          : { parentId }; // Get categories with specific parent

    return this.repository.findAndCount({
      where,
      relations: ['parent', 'children'],
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });
  }

  async findByParent(parentId: string | null): Promise<Category[]> {
    return this.repository.find({
      where: parentId === null ? { parentId: IsNull() } : { parentId },
      relations: ['children'],
      order: { name: 'ASC' },
    });
  }

  async update(id: string, category: Partial<Category>): Promise<Category> {
    await this.repository.update(id, category);
    const updatedCategory = await this.findById(id);
    if (!updatedCategory) {
      throw new Error(`Category with ID ${id} not found after update`);
    }
    return updatedCategory;
  }

  async delete(id: string): Promise<void> {
    await this.repository.softDelete(id);
  }

  async slugExists(slug: string, excludeId?: string): Promise<boolean> {
    const where = excludeId ? { slug, id: Not(excludeId) } : { slug };

    const count = await this.repository.count({ where });
    return count > 0;
  }

  async findSlugsStartingWith(baseSlug: string): Promise<string[]> {
    const categories = await this.repository.find({
      where: {
        slug: Like(`${baseSlug}%`),
      },
      select: { slug: true },
    });

    return categories.map((cat) => cat.slug);
  }
}
