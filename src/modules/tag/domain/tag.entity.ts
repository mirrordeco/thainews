import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

/**
 * Tag entity representing content tags
 * Simple flat structure for tagging articles and content
 */
@Entity('tags')
export class Tag extends BaseEntity {
  /**
   * Tag name (e.g., "TypeScript", "NestJS", "Backend")
   */
  @Column({ length: 50, unique: true })
  @Index()
  name: string;

  /**
   * URL-friendly slug for the tag
   * Auto-generated from name, unique across all tags
   */
  @Column({ length: 100, unique: true })
  @Index()
  slug: string;
}
