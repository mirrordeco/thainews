import { Tag } from '../domain/tag.entity';

/**
 * Tag repository port (interface)
 * Defines contract for tag data access
 * Following Hexagonal Architecture, this port is implemented by adapters
 */
export interface TagRepositoryPort {
  /**
   * Create a new tag
   * @param tag - Partial tag data
   * @returns Created tag with generated ID
   */
  create(tag: Partial<Tag>): Promise<Tag>;

  /**
   * Find tag by ID
   * @param id - Tag UUID
   * @returns Tag or null if not found
   */
  findById(id: string): Promise<Tag | null>;

  /**
   * Find tag by slug
   * @param slug - URL-friendly slug
   * @returns Tag or null if not found
   */
  findBySlug(slug: string): Promise<Tag | null>;

  /**
   * Find all tags with pagination and optional search
   * @param page - Page number (1-indexed)
   * @param limit - Number of items per page
   * @param search - Optional search query for name
   * @returns Tuple of [tags, total count]
   */
  findAll(
    page?: number,
    limit?: number,
    search?: string,
  ): Promise<[Tag[], number]>;

  /**
   * Find tags by names
   * @param names - Array of tag names to find
   * @returns Array of matching tags
   */
  findByNames(names: string[]): Promise<Tag[]>;

  /**
   * Update tag
   * @param id - Tag UUID
   * @param tag - Partial tag data to update
   * @returns Updated tag
   */
  update(id: string, tag: Partial<Tag>): Promise<Tag>;

  /**
   * Soft delete tag
   * @param id - Tag UUID
   */
  delete(id: string): Promise<void>;

  /**
   * Search tags by name (partial matching)
   * @param query - Search query
   * @param limit - Maximum number of results
   * @returns Array of matching tags
   */
  search(query: string, limit?: number): Promise<Tag[]>;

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
