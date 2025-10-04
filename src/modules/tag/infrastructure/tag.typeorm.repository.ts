import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, In, IsNull } from 'typeorm';
import { Tag } from '../domain/tag.entity';
import type { TagRepositoryPort } from './tag.repository.port';

/**
 * TypeORM implementation of Tag Repository
 * Adapter for database operations using TypeORM
 */
@Injectable()
export class TagTypeOrmRepository implements TagRepositoryPort {
  constructor(
    @InjectRepository(Tag)
    private readonly tagRepository: Repository<Tag>,
  ) {}

  /**
   * Create a new tag
   */
  async create(tag: Partial<Tag>): Promise<Tag> {
    const newTag = this.tagRepository.create(tag);
    return this.tagRepository.save(newTag);
  }

  /**
   * Find tag by ID
   */
  async findById(id: string): Promise<Tag | null> {
    return this.tagRepository.findOne({
      where: { id },
    });
  }

  /**
   * Find tag by slug
   */
  async findBySlug(slug: string): Promise<Tag | null> {
    return this.tagRepository.findOne({
      where: { slug },
    });
  }

  /**
   * Find all tags with pagination and optional search
   */
  async findAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
  ): Promise<[Tag[], number]> {
    const skip = (page - 1) * limit;

    const queryBuilder = this.tagRepository
      .createQueryBuilder('tag')
      .where('tag.deletedAt IS NULL');

    if (search) {
      queryBuilder.andWhere('LOWER(tag.name) LIKE LOWER(:search)', {
        search: `%${search}%`,
      });
    }

    return queryBuilder
      .orderBy('tag.name', 'ASC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();
  }

  /**
   * Find tags by names
   */
  async findByNames(names: string[]): Promise<Tag[]> {
    if (names.length === 0) {
      return [];
    }

    return this.tagRepository.find({
      where: { name: In(names) },
    });
  }

  /**
   * Update tag
   */
  async update(id: string, tag: Partial<Tag>): Promise<Tag> {
    await this.tagRepository.update(id, tag);
    const updated = await this.findById(id);
    if (!updated) {
      throw new Error(`Tag with ID ${id} not found after update`);
    }
    return updated;
  }

  /**
   * Soft delete tag
   */
  async delete(id: string): Promise<void> {
    await this.tagRepository.softDelete(id);
  }

  /**
   * Search tags by name (partial matching)
   */
  async search(query: string, limit: number = 20): Promise<Tag[]> {
    return this.tagRepository.find({
      where: {
        name: Like(`%${query}%`),
        deletedAt: IsNull(),
      },
      order: {
        name: 'ASC',
      },
      take: limit,
    });
  }

  /**
   * Check if slug exists
   */
  async slugExists(slug: string, excludeId?: string): Promise<boolean> {
    const queryBuilder = this.tagRepository
      .createQueryBuilder('tag')
      .where('tag.slug = :slug', { slug })
      .andWhere('tag.deletedAt IS NULL');

    if (excludeId) {
      queryBuilder.andWhere('tag.id != :excludeId', { excludeId });
    }

    const count = await queryBuilder.getCount();
    return count > 0;
  }

  /**
   * Find all slugs starting with a base slug
   */
  async findSlugsStartingWith(baseSlug: string): Promise<string[]> {
    const tags = await this.tagRepository
      .createQueryBuilder('tag')
      .select('tag.slug')
      .where('tag.slug LIKE :pattern', { pattern: `${baseSlug}%` })
      .andWhere('tag.deletedAt IS NULL')
      .getMany();

    return tags.map((tag) => tag.slug);
  }
}
