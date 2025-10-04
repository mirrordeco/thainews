import { DataSource } from 'typeorm';
import { Role, RoleEnum } from '../../modules/user/domain/role.entity';
import { Status, StatusEnum } from '../../modules/user/domain/status.entity';

/**
 * Seed roles and statuses
 * These are lookup tables with fixed IDs
 *
 * @param dataSource - TypeORM DataSource
 */
export async function seedRolesAndStatuses(
  dataSource: DataSource,
): Promise<void> {
  const roleRepository = dataSource.getRepository(Role);
  const statusRepository = dataSource.getRepository(Status);

  console.log('Seeding roles and statuses...');

  // Define roles
  const roles: Role[] = [
    {
      id: RoleEnum.ADMIN,
      name: 'Admin',
      description: 'System administrator with full access',
    },
    {
      id: RoleEnum.EDITOR,
      name: 'Editor',
      description: 'Content editor with article management permissions',
    },
    {
      id: RoleEnum.VIEWER,
      name: 'Viewer',
      description: 'Read-only user with limited permissions',
    },
  ];

  // Define statuses
  const statuses: Status[] = [
    {
      id: StatusEnum.ACTIVE,
      name: 'Active',
      description: 'User account is active and can access the system',
    },
    {
      id: StatusEnum.INACTIVE,
      name: 'Inactive',
      description: 'User account is inactive and cannot access the system',
    },
  ];

  // Insert roles (idempotent - skip if already exists)
  for (const role of roles) {
    const existingRole = await roleRepository.findOne({
      where: { id: role.id },
    });

    if (!existingRole) {
      await roleRepository.save(role);
      console.log(`  ✓ Created role: ${role.name} (ID: ${role.id})`);
    } else {
      console.log(`  - Role already exists: ${role.name} (ID: ${role.id})`);
    }
  }

  // Insert statuses (idempotent - skip if already exists)
  for (const status of statuses) {
    const existingStatus = await statusRepository.findOne({
      where: { id: status.id },
    });

    if (!existingStatus) {
      await statusRepository.save(status);
      console.log(`  ✓ Created status: ${status.name} (ID: ${status.id})`);
    } else {
      console.log(
        `  - Status already exists: ${status.name} (ID: ${status.id})`,
      );
    }
  }

  console.log('Roles and statuses seeded successfully!\n');
}
