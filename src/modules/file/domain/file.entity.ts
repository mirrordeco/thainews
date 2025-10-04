import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../user/domain/user.entity';

/**
 * File entity representing uploaded files
 * Supports both local and S3 storage
 */
@Entity('files')
export class File extends BaseEntity {
  /**
   * Original filename as uploaded by the user
   */
  @Column({ length: 255 })
  originalName: string;

  /**
   * Stored filename (unique, generated)
   */
  @Column({ length: 255, unique: true })
  @Index()
  filename: string;

  /**
   * MIME type of the file (e.g., image/jpeg, application/pdf)
   */
  @Column({ length: 100 })
  mimeType: string;

  /**
   * File size in bytes
   */
  @Column({ type: 'bigint' })
  size: number;

  /**
   * Storage path (local path or S3 key)
   */
  @Column({ type: 'text' })
  path: string;

  /**
   * Public URL to access the file
   */
  @Column({ type: 'text' })
  url: string;

  /**
   * User who uploaded the file
   */
  @ManyToOne(() => User, { eager: false })
  @JoinColumn({ name: 'uploadedById' })
  uploadedBy: User;

  /**
   * ID of the user who uploaded the file
   */
  @Column({ type: 'uuid' })
  @Index()
  uploadedById: string;
}
