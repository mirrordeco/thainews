/**
 * Article status enumeration
 * Defines the publication state of an article
 */
export enum ArticleStatus {
  /**
   * Article is in draft state - not visible to public
   */
  DRAFT = 'draft',

  /**
   * Article is published - visible to public
   */
  PUBLISHED = 'published',

  /**
   * Article is archived - hidden from public but retained
   */
  ARCHIVED = 'archived',
}
