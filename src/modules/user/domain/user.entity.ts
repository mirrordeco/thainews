import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Exclude } from 'class-transformer';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Role } from './role.entity';
import { Status } from './status.entity';

/**
 * User entity representing system users
 */
@Entity('users')
export class User extends BaseEntity {
  @Column({ unique: true, length: 255 })
  @Index()
  email: string;

  @Column({ length: 255 })
  @Exclude()
  password: string;

  @Column({ length: 100, nullable: true })
  firstName?: string;

  @Column({ length: 100, nullable: true })
  lastName?: string;

  @Column({ nullable: true })
  photo?: string;

  @ManyToOne(() => Role, { eager: true })
  @JoinColumn({ name: 'roleId' })
  role: Role;

  @Column()
  roleId: number;

  @ManyToOne(() => Status, { eager: true })
  @JoinColumn({ name: 'statusId' })
  status: Status;

  @Column()
  statusId: number;

  @Column({ nullable: true })
  @Exclude()
  hash?: string;

  // Social login providers
  @Column({ nullable: true })
  provider?: string;

  @Column({ nullable: true })
  socialId?: string;

  // Get full name
  get fullName(): string {
    return `${this.firstName || ''} ${this.lastName || ''}`.trim();
  }
}
