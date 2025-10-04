import { DataSource } from 'typeorm';
import { Category } from '../../modules/category/domain/category.entity';

/**
 * Generate URL-friendly slug from name
 */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Seed categories with hierarchical structure
 * Creates main categories and subcategories
 *
 * @param dataSource - TypeORM DataSource
 */
export async function seedCategories(dataSource: DataSource): Promise<void> {
  const categoryRepository = dataSource.getRepository(Category);

  console.log('Seeding categories...');

  // Define categories with parent-child relationships
  const categoriesData = [
    {
      name: 'Politics',
      description:
        'Political news, government policies, and international relations',
    },
    {
      name: 'Business',
      description: 'Business news, economy, markets, and financial updates',
    },
    {
      name: 'Technology',
      description: 'Tech news, innovations, gadgets, and digital trends',
    },
    {
      name: 'Sports',
      description: 'Sports news, matches, tournaments, and athlete profiles',
    },
    {
      name: 'Entertainment',
      description: 'Entertainment news, movies, music, and celebrity updates',
    },
    {
      name: 'Health',
      description:
        'Health news, medical research, wellness, and lifestyle tips',
    },
    {
      name: 'Education',
      description: 'Education news, schools, universities, and learning',
    },
    {
      name: 'Travel',
      description: 'Travel news, destinations, tips, and tourism updates',
    },
    {
      name: 'Lifestyle',
      description: 'Lifestyle news, fashion, food, and culture',
    },
    {
      name: 'Environment',
      description: 'Environmental news, climate change, and sustainability',
    },
  ];

  // Store created categories for parent-child relationships
  const createdCategories: { [key: string]: Category } = {};

  // Create main categories
  for (const categoryData of categoriesData) {
    const slug = slugify(categoryData.name);
    const existingCategory = await categoryRepository.findOne({
      where: { slug },
    });

    if (!existingCategory) {
      const category = categoryRepository.create({
        name: categoryData.name,
        slug,
        description: categoryData.description,
      });
      const savedCategory = await categoryRepository.save(category);
      createdCategories[categoryData.name] = savedCategory;
      console.log(`  ✓ Created category: ${categoryData.name}`);
    } else {
      createdCategories[categoryData.name] = existingCategory;
      console.log(`  - Category already exists: ${categoryData.name}`);
    }
  }

  // Create subcategories with parent relationships
  const subcategoriesData = [
    {
      name: 'Thai Politics',
      parent: 'Politics',
      description: 'News about Thai political affairs and government',
    },
    {
      name: 'International Politics',
      parent: 'Politics',
      description: 'Global political news and international relations',
    },
    {
      name: 'Startups',
      parent: 'Business',
      description: 'Startup news, funding, and entrepreneurship',
    },
    {
      name: 'Stock Market',
      parent: 'Business',
      description: 'Stock market updates and investment news',
    },
    {
      name: 'Mobile Tech',
      parent: 'Technology',
      description: 'Smartphones, tablets, and mobile applications',
    },
    {
      name: 'Artificial Intelligence',
      parent: 'Technology',
      description: 'AI news, machine learning, and automation',
    },
    {
      name: 'Football',
      parent: 'Sports',
      description: 'Football news, matches, and player updates',
    },
    {
      name: 'Basketball',
      parent: 'Sports',
      description: 'Basketball news, NBA, and player updates',
    },
    {
      name: 'Movies',
      parent: 'Entertainment',
      description: 'Movie news, reviews, and box office updates',
    },
    {
      name: 'Music',
      parent: 'Entertainment',
      description: 'Music news, album releases, and concerts',
    },
  ];

  // Create subcategories
  for (const subcategoryData of subcategoriesData) {
    const slug = slugify(subcategoryData.name);
    const existingCategory = await categoryRepository.findOne({
      where: { slug },
    });

    if (!existingCategory) {
      const parentCategory = createdCategories[subcategoryData.parent];
      if (parentCategory) {
        const subcategory = categoryRepository.create({
          name: subcategoryData.name,
          slug,
          description: subcategoryData.description,
          parentId: parentCategory.id,
        });
        await categoryRepository.save(subcategory);
        console.log(
          `  ✓ Created subcategory: ${subcategoryData.name} (parent: ${subcategoryData.parent})`,
        );
      } else {
        console.log(
          `  ! Warning: Parent category not found for ${subcategoryData.name}`,
        );
      }
    } else {
      console.log(`  - Subcategory already exists: ${subcategoryData.name}`);
    }
  }

  console.log('Categories seeded successfully!\n');
}
