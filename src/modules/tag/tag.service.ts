import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Inject,
} from '@nestjs/common';
import { Tag } from './domain/tag.entity';
import type { TagRepositoryPort } from './infrastructure/tag.repository.port';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { generateSlug, generateUniqueSlug } from '../../utils/slug.util';

/**
 * Tag Service
 * Handles business logic for tag management
 * Implements validation, slug generation, and search operations
 */
@Injectable()
export class TagService {
  constructor(
    @Inject('TagRepositoryPort')
    private readonly tagRepository: TagRepositoryPort,
  ) {}

  /**
   * Create a new tag
   * Generates unique slug from name
   *
   * @param dto - Tag creation data
   * @returns Created tag
   * @throws BadRequestException if name is invalid
   * @throws ConflictException if slug already exists
   */
  async create(dto: CreateTagDto): Promise<Tag> {
    // Generate slug from name
    const baseSlug = generateSlug(dto.name);
    if (!baseSlug) {
      throw new BadRequestException('Tag name must contain valid characters');
    }

    // Check if slug exists and make it unique if needed
    const existingSlugs =
      await this.tagRepository.findSlugsStartingWith(baseSlug);
    const uniqueSlug = generateUniqueSlug(baseSlug, existingSlugs);

    // Create tag
    return this.tagRepository.create({
      name: dto.name,
      slug: uniqueSlug,
    });
  }

  /**
   * Find all tags with pagination and optional search
   *
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 10)
   * @param search - Optional search query for name filtering
   * @returns Tuple of [tags, total count]
   */
  async findAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
  ): Promise<[Tag[], number]> {
    return this.tagRepository.findAll(page, limit, search);
  }

  /**
   * Find tag by ID
   *
   * @param id - Tag UUID
   * @returns Tag
   * @throws NotFoundException if tag not found
   */
  async findById(id: string): Promise<Tag> {
    const tag = await this.tagRepository.findById(id);

    if (!tag) {
      throw new NotFoundException(`Tag with ID ${id} not found`);
    }

    return tag;
  }

  /**
   * Find tag by slug
   *
   * @param slug - URL-friendly slug
   * @returns Tag
   * @throws NotFoundException if tag not found
   */
  async findBySlug(slug: string): Promise<Tag> {
    const tag = await this.tagRepository.findBySlug(slug);

    if (!tag) {
      throw new NotFoundException(`Tag with slug "${slug}" not found`);
    }

    return tag;
  }

  /**
   * Find or create tags by names
   * Useful for batch tag operations (e.g., article tagging)
   * Finds existing tags and creates missing ones
   *
   * @param names - Array of tag names
   * @returns Array of tags (existing + newly created)
   */
  async findOrCreate(names: string[]): Promise<Tag[]> {
    if (!names || names.length === 0) {
      return [];
    }

    // Remove duplicates and trim names
    const uniqueNames = [...new Set(names.map((name) => name.trim()))].filter(
      (name) => name.length > 0,
    );

    // Find existing tags
    const existingTags = await this.tagRepository.findByNames(uniqueNames);
    const existingNames = new Set(existingTags.map((tag) => tag.name));

    // Identify missing tag names
    const missingNames = uniqueNames.filter((name) => !existingNames.has(name));

    // Create missing tags
    const newTags: Tag[] = [];
    for (const name of missingNames) {
      try {
        const tag = await this.create({ name });
        newTags.push(tag);
      } catch (error) {
        // If tag creation fails (e.g., race condition), try to find it
        const existingTag = await this.tagRepository.findByNames([name]);
        if (existingTag.length > 0) {
          newTags.push(existingTag[0]);
        }
      }
    }

    return [...existingTags, ...newTags];
  }

  /**
   * Update tag
   * Regenerates slug if name changed
   *
   * @param id - Tag UUID
   * @param dto - Update data
   * @returns Updated tag
   * @throws NotFoundException if tag not found
   * @throws BadRequestException if name is invalid
   */
  async update(id: string, dto: UpdateTagDto): Promise<Tag> {
    // Check if tag exists
    const existingTag = await this.tagRepository.findById(id);
    if (!existingTag) {
      throw new NotFoundException(`Tag with ID ${id} not found`);
    }

    // Generate new slug if name changed
    let slug = existingTag.slug;
    if (dto.name && dto.name !== existingTag.name) {
      const baseSlug = generateSlug(dto.name);
      if (!baseSlug) {
        throw new BadRequestException('Tag name must contain valid characters');
      }

      const existingSlugs =
        await this.tagRepository.findSlugsStartingWith(baseSlug);
      slug = generateUniqueSlug(
        baseSlug,
        existingSlugs.filter((s) => s !== existingTag.slug),
      );
    }

    // Update tag
    return this.tagRepository.update(id, {
      ...dto,
      slug,
    });
  }

  /**
   * Delete tag
   * Soft deletes the tag
   *
   * @param id - Tag UUID
   * @throws NotFoundException if tag not found
   */
  async delete(id: string): Promise<void> {
    const tag = await this.tagRepository.findById(id);

    if (!tag) {
      throw new NotFoundException(`Tag with ID ${id} not found`);
    }

    await this.tagRepository.delete(id);
  }

  /**
   * Search tags by name (autocomplete)
   * Performs partial matching for tag autocomplete functionality
   *
   * @param query - Search query
   * @param limit - Maximum results (default: 20)
   * @returns Array of matching tags
   */
  async search(query: string, limit: number = 20): Promise<Tag[]> {
    if (!query || query.trim().length === 0) {
      return [];
    }

    return this.tagRepository.search(query.trim(), limit);
  }
}
