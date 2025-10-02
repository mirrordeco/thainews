import { User } from '../domain/user.entity';

/**
 * User repository port (interface)
 * Defines contract for user data access
 */
export interface UserRepositoryPort {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findBySocialId(socialId: string, provider: string): Promise<User | null>;
  create(user: Partial<User>): Promise<User>;
  update(id: string, user: Partial<User>): Promise<User>;
  delete(id: string): Promise<void>;
  findAll(page?: number, limit?: number): Promise<[User[], number]>;
}
