import AppDataSource from '../data-source';
import { seedRolesAndStatuses } from './1-role-status.seed';
import { seedUsers } from './2-user.seed';
import { seedCategories } from './3-category.seed';
import { seedTags } from './4-tag.seed';
import { seedArticles } from './5-article.seed';

/**
 * Main seed runner
 * Executes all seed files in order
 *
 * Run with: pnpm run seed:run
 * Or: ts-node src/database/seeds/run-seed.ts
 */
async function runSeeds(): Promise<void> {
  console.log('====================================');
  console.log('Starting Database Seeding Process');
  console.log('====================================\n');

  try {
    // Initialize database connection
    console.log('Connecting to database...');
    await AppDataSource.initialize();
    console.log('✓ Database connection established\n');

    // Run seeds in order (respecting foreign key dependencies)
    await seedRolesAndStatuses(AppDataSource);
    await seedUsers(AppDataSource);
    await seedCategories(AppDataSource);
    await seedTags(AppDataSource);
    await seedArticles(AppDataSource);

    console.log('====================================');
    console.log('Database Seeding Completed Successfully!');
    console.log('====================================\n');

    console.log('Summary:');
    console.log('  - Roles and Statuses: Seeded');
    console.log('  - Users: Seeded');
    console.log('  - Categories: Seeded');
    console.log('  - Tags: Seeded');
    console.log('  - Articles: Seeded\n');

    console.log('Default Users Created:');
    console.log('  Admin:  admin@thainews.com / Admin@123');
    console.log('  Editor: editor@thainews.com / Editor@123');
    console.log('  Viewer: viewer@thainews.com / Viewer@123\n');

    // Close database connection
    await AppDataSource.destroy();
    console.log('✓ Database connection closed');

    process.exit(0);
  } catch (error) {
    console.error('\n====================================');
    console.error('ERROR: Database Seeding Failed');
    console.error('====================================\n');
    console.error('Error details:', error);

    // Close database connection on error
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }

    process.exit(1);
  }
}

// Execute seeding
runSeeds();
