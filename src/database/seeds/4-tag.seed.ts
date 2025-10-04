import { DataSource } from 'typeorm';
import { Tag } from '../../modules/tag/domain/tag.entity';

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
 * Seed tags for content categorization
 * Creates common tags used for articles
 *
 * @param dataSource - TypeORM DataSource
 */
export async function seedTags(dataSource: DataSource): Promise<void> {
  const tagRepository = dataSource.getRepository(Tag);

  console.log('Seeding tags...');

  // Define common tags
  const tagsData = [
    'Breaking News',
    'Trending',
    'Opinion',
    'Analysis',
    'Interview',
    'Feature',
    'Investigation',
    'Editorial',
    'Commentary',
    'Review',
    'Spotlight',
    'Exclusive',
    'In-Depth',
    'Quick Read',
    'Long Read',
    'Video',
    'Photo Essay',
    'Infographic',
    'Live Update',
    'Developing Story',
    'Thailand',
    'Bangkok',
    'ASEAN',
    'Asia',
    'World',
    'Economy',
    'Finance',
    'Innovation',
    'Science',
    'Research',
    'COVID-19',
    'Climate Change',
    'Sustainability',
    'Human Rights',
    'Social Issues',
    'Culture',
    'Arts',
    'Food',
    'Fashion',
    'Wellness',
    'Fitness',
  ];

  // Insert tags (idempotent - skip if already exists)
  for (const tagName of tagsData) {
    const slug = slugify(tagName);
    const existingTag = await tagRepository.findOne({ where: { slug } });

    if (!existingTag) {
      const tag = tagRepository.create({
        name: tagName,
        slug,
      });
      await tagRepository.save(tag);
      console.log(`  ✓ Created tag: ${tagName}`);
    } else {
      console.log(`  - Tag already exists: ${tagName}`);
    }
  }

  console.log('Tags seeded successfully!\n');
}
