import { Entity, Column, PrimaryColumn } from 'typeorm';

export enum StatusEnum {
  ACTIVE = 1,
  INACTIVE = 2,
}

/**
 * Status entity for user status management
 */
@Entity('statuses')
export class Status {
  @PrimaryColumn()
  id: number;

  @Column({ unique: true, length: 50 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;
}
