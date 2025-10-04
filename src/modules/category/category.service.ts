import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { Category } from './domain/category.entity';
import type { CategoryRepositoryPort } from './infrastructure/category.repository.port';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { generateSlug, generateUniqueSlug } from '../../utils/slug.util';

/**
 * Category Service
 * Handles business logic for category management
 * Implements validation, slug generation, and hierarchical operations
 */
@Injectable()
export class CategoryService {
  constructor(
    @Inject('CategoryRepositoryPort')
    private readonly categoryRepository: CategoryRepositoryPort,
  ) {}

  /**
   * Create a new category
   * Validates parent existence, generates unique slug, prevents circular relationships
   *
   * @param dto - Category creation data
   * @returns Created category
   * @throws BadRequestException if parent doesn't exist or circular relationship detected
   * @throws ConflictException if slug already exists
   */
  async create(dto: CreateCategoryDto): Promise<Category> {
    // Validate parent exists if parentId is provided
    if (dto.parentId) {
      const parent = await this.categoryRepository.findById(dto.parentId);
      if (!parent) {
        throw new BadRequestException(
          `Parent category with ID ${dto.parentId} not found`,
        );
      }
    }

    // Generate slug from name
    const baseSlug = generateSlug(dto.name);
    if (!baseSlug) {
      throw new BadRequestException(
        'Category name must contain valid characters',
      );
    }

    // Check if slug exists and make it unique if needed
    const existingSlugs =
      await this.categoryRepository.findSlugsStartingWith(baseSlug);
    const uniqueSlug = generateUniqueSlug(baseSlug, existingSlugs);

    // Create category
    return this.categoryRepository.create({
      name: dto.name,
      slug: uniqueSlug,
      description: dto.description,
      parentId: dto.parentId,
    });
  }

  /**
   * Find all categories with pagination
   *
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 10)
   * @param parentId - Optional parent ID filter (null for root, undefined for all)
   * @returns Tuple of [categories, total count]
   */
  async findAll(
    page: number = 1,
    limit: number = 10,
    parentId?: string | null,
  ): Promise<[Category[], number]> {
    return this.categoryRepository.findAll(page, limit, parentId);
  }

  /**
   * Find category by ID
   *
   * @param id - Category UUID
   * @returns Category with parent and children relations
   * @throws NotFoundException if category not found
   */
  async findById(id: string): Promise<Category> {
    const category = await this.categoryRepository.findById(id);

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return category;
  }

  /**
   * Find category by slug
   *
   * @param slug - URL-friendly slug
   * @returns Category with parent and children relations
   * @throws NotFoundException if category not found
   */
  async findBySlug(slug: string): Promise<Category> {
    const category = await this.categoryRepository.findBySlug(slug);

    if (!category) {
      throw new NotFoundException(`Category with slug "${slug}" not found`);
    }

    return category;
  }

  /**
   * Update category
   * Validates parent existence, regenerates slug if name changed, prevents circular relationships
   *
   * @param id - Category UUID
   * @param dto - Update data
   * @returns Updated category
   * @throws NotFoundException if category not found
   * @throws BadRequestException if parent doesn't exist or circular relationship detected
   */
  async update(id: string, dto: UpdateCategoryDto): Promise<Category> {
    // Check if category exists
    const existingCategory = await this.categoryRepository.findById(id);
    if (!existingCategory) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    // Validate parent exists if parentId is provided
    if (dto.parentId !== undefined) {
      if (dto.parentId === id) {
        throw new BadRequestException('Category cannot be its own parent');
      }

      if (dto.parentId) {
        const parent = await this.categoryRepository.findById(dto.parentId);
        if (!parent) {
          throw new BadRequestException(
            `Parent category with ID ${dto.parentId} not found`,
          );
        }

        // Check for circular relationship
        await this.validateNoCircularRelationship(id, dto.parentId);
      }
    }

    // Generate new slug if name changed
    let slug = existingCategory.slug;
    if (dto.name && dto.name !== existingCategory.name) {
      const baseSlug = generateSlug(dto.name);
      if (!baseSlug) {
        throw new BadRequestException(
          'Category name must contain valid characters',
        );
      }

      const existingSlugs =
        await this.categoryRepository.findSlugsStartingWith(baseSlug);
      slug = generateUniqueSlug(
        baseSlug,
        existingSlugs.filter((s) => s !== existingCategory.slug),
      );
    }

    // Update category
    return this.categoryRepository.update(id, {
      ...dto,
      slug,
    });
  }

  /**
   * Delete category
   * Soft deletes the category and sets children's parentId to null
   *
   * @param id - Category UUID
   * @throws NotFoundException if category not found
   */
  async delete(id: string): Promise<void> {
    const category = await this.categoryRepository.findById(id);

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    // Set children's parentId to null before deleting
    if (category.children && category.children.length > 0) {
      for (const child of category.children) {
        await this.categoryRepository.update(child.id, { parentId: null });
      }
    }

    await this.categoryRepository.delete(id);
  }

  /**
   * Validate that setting a parent doesn't create a circular relationship
   * Traverses up the parent chain to ensure the category doesn't appear in its own ancestry
   *
   * @param categoryId - Category being updated
   * @param newParentId - New parent ID
   * @throws BadRequestException if circular relationship detected
   */
  private async validateNoCircularRelationship(
    categoryId: string,
    newParentId: string,
  ): Promise<void> {
    let currentParentId: string | undefined | null = newParentId;
    const visitedIds = new Set<string>([categoryId]);

    while (currentParentId) {
      if (visitedIds.has(currentParentId)) {
        throw new BadRequestException(
          'Circular relationship detected: Category cannot be a descendant of itself',
        );
      }

      visitedIds.add(currentParentId);
      const parent = await this.categoryRepository.findById(currentParentId);

      if (!parent) {
        break;
      }

      currentParentId = parent.parentId;
    }
  }
}
