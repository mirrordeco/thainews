import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../domain/user.entity';
import { UserRepositoryPort } from './user.repository.port';

/**
 * TypeORM implementation of user repository
 */
@Injectable()
export class UserRepository implements UserRepositoryPort {
  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>,
  ) {}

  async findById(id: string): Promise<User | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.repository.findOne({ where: { email } });
  }

  async findBySocialId(
    socialId: string,
    provider: string,
  ): Promise<User | null> {
    return this.repository.findOne({
      where: { socialId, provider },
    });
  }

  async create(user: Partial<User>): Promise<User> {
    const newUser = this.repository.create(user);
    return this.repository.save(newUser);
  }

  async update(id: string, user: Partial<User>): Promise<User> {
    await this.repository.update(id, user);
    const updatedUser = await this.findById(id);
    if (!updatedUser) {
      throw new Error(`User with ID ${id} not found after update`);
    }
    return updatedUser;
  }

  async delete(id: string): Promise<void> {
    await this.repository.softDelete(id);
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
  ): Promise<[User[], number]> {
    const skip = (page - 1) * limit;
    return this.repository.findAndCount({
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });
  }
}
