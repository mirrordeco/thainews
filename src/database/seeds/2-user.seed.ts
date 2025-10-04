import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../../modules/user/domain/user.entity';
import { RoleEnum } from '../../modules/user/domain/role.entity';
import { StatusEnum } from '../../modules/user/domain/status.entity';

/**
 * Seed users with different roles
 * Creates admin, editor, and viewer accounts for testing
 *
 * @param dataSource - TypeORM DataSource
 */
export async function seedUsers(dataSource: DataSource): Promise<void> {
  const userRepository = dataSource.getRepository(User);

  console.log('Seeding users...');

  // Hash the passwords
  const salt = await bcrypt.genSalt(10);

  // Define users with their credentials
  const users: Partial<User>[] = [
    {
      email: 'admin@thainews.com',
      password: await bcrypt.hash('Admin@123', salt),
      firstName: 'Admin',
      lastName: 'User',
      roleId: RoleEnum.ADMIN,
      statusId: StatusEnum.ACTIVE,
      provider: 'email',
    },
    {
      email: 'editor@thainews.com',
      password: await bcrypt.hash('Editor@123', salt),
      firstName: 'Editor',
      lastName: 'User',
      roleId: RoleEnum.EDITOR,
      statusId: StatusEnum.ACTIVE,
      provider: 'email',
    },
    {
      email: 'viewer@thainews.com',
      password: await bcrypt.hash('Viewer@123', salt),
      firstName: 'Viewer',
      lastName: 'User',
      roleId: RoleEnum.VIEWER,
      statusId: StatusEnum.ACTIVE,
      provider: 'email',
    },
    {
      email: 'john.doe@thainews.com',
      password: await bcrypt.hash('Password@123', salt),
      firstName: 'John',
      lastName: 'Doe',
      roleId: RoleEnum.EDITOR,
      statusId: StatusEnum.ACTIVE,
      provider: 'email',
    },
    {
      email: 'jane.smith@thainews.com',
      password: await bcrypt.hash('Password@123', salt),
      firstName: 'Jane',
      lastName: 'Smith',
      roleId: RoleEnum.EDITOR,
      statusId: StatusEnum.ACTIVE,
      provider: 'email',
    },
  ];

  // Insert users (idempotent - skip if already exists)
  for (const userData of users) {
    const existingUser = await userRepository.findOne({
      where: { email: userData.email },
    });

    if (!existingUser) {
      const user = userRepository.create(userData);
      await userRepository.save(user);
      console.log(
        `  ✓ Created user: ${userData.email} (${userData.firstName} ${userData.lastName})`,
      );
    } else {
      console.log(`  - User already exists: ${userData.email}`);
    }
  }

  console.log('Users seeded successfully!\n');
}
