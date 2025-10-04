import {
  Entity,
  Column,
  Index,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

/**
 * Category entity representing content categories
 * Supports hierarchical structure with parent-child relationships
 */
@Entity('categories')
export class Category extends BaseEntity {
  /**
   * Category name (e.g., "Technology", "Sports")
   */
  @Column({ length: 100 })
  name: string;

  /**
   * URL-friendly slug for the category
   * Auto-generated from name, unique across all categories
   */
  @Column({ length: 150, unique: true })
  @Index()
  slug: string;

  /**
   * Optional description of the category
   */
  @Column({ type: 'text', nullable: true })
  description?: string;

  /**
   * Parent category ID for hierarchical structure
   * Nullable for top-level categories
   */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  parentId?: string | null;

  /**
   * Parent category relation
   * Allows building category trees
   */
  @ManyToOne(() => Category, (category) => category.children, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'parentId' })
  parent?: Category;

  /**
   * Child categories
   * For navigating down the category tree
   */
  @OneToMany(() => Category, (category) => category.parent)
  children?: Category[];
}
