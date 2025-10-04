import {
  Entity,
  Column,
  Index,
  ManyToOne,
  ManyToMany,
  JoinColumn,
  JoinTable,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Category } from '../../category/domain/category.entity';
import { User } from '../../user/domain/user.entity';
import { File } from '../../file/domain/file.entity';
import { Tag } from '../../tag/domain/tag.entity';
import { ArticleStatus } from './article-status.enum';

/**
 * Article entity representing news articles
 * Core content entity with support for categories, tags, and featured images
 */
@Entity('articles')
export class Article extends BaseEntity {
  /**
   * Article title
   */
  @Column({ length: 255 })
  title: string;

  /**
   * URL-friendly slug for the article
   * Auto-generated from title, unique across all articles
   */
  @Column({ length: 255, unique: true })
  @Index()
  slug: string;

  /**
   * Full article content (rich text/markdown)
   */
  @Column({ type: 'text' })
  content: string;

  /**
   * Optional article excerpt/summary
   * Displayed in article lists and previews
   */
  @Column({ type: 'text', nullable: true })
  excerpt?: string;

  /**
   * Featured/thumbnail image ID
   */
  @Column({ type: 'uuid', nullable: true })
  featuredImageId?: string;

  /**
   * Featured/thumbnail image relation
   */
  @ManyToOne(() => File, { eager: true, nullable: true })
  @JoinColumn({ name: 'featuredImageId' })
  featuredImage?: File;

  /**
   * Category ID for article classification
   */
  @Column({ type: 'uuid' })
  @Index()
  categoryId: string;

  /**
   * Category relation
   * Each article belongs to one category
   */
  @ManyToOne(() => Category, { eager: true })
  @JoinColumn({ name: 'categoryId' })
  category: Category;

  /**
   * Author user ID
   */
  @Column({ type: 'uuid' })
  @Index()
  authorId: string;

  /**
   * Author relation
   * The user who created the article
   */
  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: 'authorId' })
  author: User;

  /**
   * Publication status
   */
  @Column({
    type: 'enum',
    enum: ArticleStatus,
    default: ArticleStatus.DRAFT,
  })
  @Index()
  status: ArticleStatus;

  /**
   * Publication date/time
   * Set when article is first published
   */
  @Column({ type: 'timestamp', nullable: true })
  @Index()
  publishedAt?: Date;

  /**
   * View counter
   * Tracks how many times the article has been viewed
   */
  @Column({ type: 'integer', default: 0 })
  viewCount: number;

  /**
   * Tags relation (many-to-many)
   * Articles can have multiple tags for better categorization
   */
  @ManyToMany(() => Tag, { eager: true })
  @JoinTable({
    name: 'article_tags',
    joinColumn: { name: 'articleId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'tagId', referencedColumnName: 'id' },
  })
  tags: Tag[];
}
