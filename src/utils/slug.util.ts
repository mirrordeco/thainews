/**
 * Slug utility functions
 * Handles conversion of text to URL-friendly slugs
 */

/**
 * Generate a URL-friendly slug from text
 * Handles Thai characters, special characters, and spaces
 *
 * @param text - Text to convert to slug
 * @returns URL-friendly slug (lowercase, hyphenated)
 *
 * @example
 * generateSlug('Hello World') // 'hello-world'
 * generateSlug('ข่าวประจำวัน') // 'ข่าวประจำวัน'
 * generateSlug('News & Events 2024!') // 'news-events-2024'
 */
export function generateSlug(text: string): string {
  if (!text) {
    return '';
  }

  return (
    text
      .toString()
      .toLowerCase()
      .trim()
      // Replace spaces with hyphens
      .replace(/\s+/g, '-')
      // Remove special characters except Thai characters, alphanumeric, and hyphens
      .replace(/[^\u0E00-\u0E7Fa-z0-9-]/g, '')
      // Replace multiple hyphens with single hyphen
      .replace(/-+/g, '-')
      // Remove leading and trailing hyphens
      .replace(/^-+|-+$/g, '')
  );
}

/**
 * Generate a unique slug by appending a counter if needed
 *
 * @param baseSlug - Base slug to make unique
 * @param existingSlugs - Array of existing slugs to check against
 * @returns Unique slug
 *
 * @example
 * generateUniqueSlug('news', ['news', 'news-1']) // 'news-2'
 */
export function generateUniqueSlug(
  baseSlug: string,
  existingSlugs: string[],
): string {
  let slug = baseSlug;
  let counter = 1;

  while (existingSlugs.includes(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}
