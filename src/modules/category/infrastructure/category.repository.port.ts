import { Category } from '../domain/category.entity';

/**
 * Category repository port (interface)
 * Defines contract for category data access
 * Following Hexagonal Architecture, this port is implemented by adapters
 */
export interface CategoryRepositoryPort {
  /**
   * Create a new category
   * @param category - Partial category data
   * @returns Created category with generated ID
   */
  create(category: Partial<Category>): Promise<Category>;

  /**
   * Find category by ID
   * @param id - Category UUID
   * @returns Category or null if not found
   */
  findById(id: string): Promise<Category | null>;

  /**
   * Find category by slug
   * @param slug - URL-friendly slug
   * @returns Category or null if not found
   */
  findBySlug(slug: string): Promise<Category | null>;

  /**
   * Find all categories with pagination
   * @param page - Page number (1-indexed)
   * @param limit - Number of items per page
   * @param parentId - Optional parent ID to filter by
   * @returns Tuple of [categories, total count]
   */
  findAll(
    page?: number,
    limit?: number,
    parentId?: string | null,
  ): Promise<[Category[], number]>;

  /**
   * Find categories by parent ID
   * @param parentId - Parent category ID (null for root categories)
   * @returns Array of child categories
   */
  findByParent(parentId: string | null): Promise<Category[]>;

  /**
   * Update category
   * @param id - Category UUID
   * @param category - Partial category data to update
   * @returns Updated category
   */
  update(id: string, category: Partial<Category>): Promise<Category>;

  /**
   * Soft delete category
   * @param id - Category UUID
   */
  delete(id: string): Promise<void>;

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
