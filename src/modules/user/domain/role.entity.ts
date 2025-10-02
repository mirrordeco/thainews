import { Entity, Column, PrimaryColumn } from 'typeorm';

export enum RoleEnum {
  ADMIN = 1,
  EDITOR = 2,
  VIEWER = 3,
}

/**
 * Role entity for user role management
 */
@Entity('roles')
export class Role {
  @PrimaryColumn()
  id: number;

  @Column({ unique: true, length: 50 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;
}
