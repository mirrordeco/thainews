import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { UserRepository } from './infrastructure/user.typeorm.repository';
import { User } from './domain/user.entity';
import { StatusEnum } from './domain/status.entity';
import { RoleEnum } from './domain/role.entity';

/**
 * User service
 * Handles user-related business logic
 */
@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  /**
   * Find user by email
   * @param email - User email
   * @returns User entity or null if not found
   */
  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findByEmail(email.toLowerCase());
  }

  /**
   * Find user by ID
   * @param id - User ID
   * @returns User entity
   * @throws NotFoundException if user not found
   */
  async findById(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  /**
   * Find user by social ID
   * @param socialId - Social provider ID
   * @param provider - Social provider name (apple, facebook, google, line)
   * @returns User entity or null if not found
   */
  async findBySocialId(
    socialId: string,
    provider: string,
  ): Promise<User | null> {
    return this.userRepository.findBySocialId(socialId, provider);
  }

  /**
   * Create new user
   * @param userData - User data to create
   * @returns Created user entity
   * @throws ConflictException if email already exists
   */
  async create(userData: Partial<User>): Promise<User> {
    // Check if email already exists
    if (userData.email) {
      const existingUser = await this.findByEmail(userData.email);
      if (existingUser) {
        throw new ConflictException('Email already exists');
      }
    }

    // Normalize email to lowercase
    if (userData.email) {
      userData.email = userData.email.toLowerCase();
    }

    // Set default status and role if not provided
    if (!userData.statusId) {
      userData.statusId = StatusEnum.ACTIVE;
    }

    if (!userData.roleId) {
      userData.roleId = RoleEnum.VIEWER;
    }

    return this.userRepository.create(userData);
  }

  /**
   * Update user
   * @param id - User ID
   * @param userData - User data to update
   * @returns Updated user entity
   * @throws NotFoundException if user not found
   * @throws ConflictException if email already exists for another user
   */
  async update(id: string, userData: Partial<User>): Promise<User> {
    // Check if user exists
    await this.findById(id);

    // Check if email is being changed and already exists
    if (userData.email) {
      const existingUser = await this.findByEmail(userData.email);
      if (existingUser && existingUser.id !== id) {
        throw new ConflictException('Email already exists');
      }
      // Normalize email to lowercase
      userData.email = userData.email.toLowerCase();
    }

    return this.userRepository.update(id, userData);
  }

  /**
   * Delete user (soft delete)
   * @param id - User ID
   * @throws NotFoundException if user not found
   */
  async delete(id: string): Promise<void> {
    // Check if user exists
    await this.findById(id);
    await this.userRepository.delete(id);
  }

  /**
   * Find all users with pagination
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 10)
   * @returns Tuple of [users array, total count]
   */
  async findAll(
    page: number = 1,
    limit: number = 10,
  ): Promise<[User[], number]> {
    return this.userRepository.findAll(page, limit);
  }

  /**
   * Update user's refresh token hash
   * @param userId - User ID
   * @param refreshToken - Refresh token to hash and store
   */
  async updateRefreshToken(
    userId: string,
    refreshToken: string | null,
  ): Promise<void> {
    await this.userRepository.update(userId, {
      hash: refreshToken ?? undefined,
    });
  }
}
