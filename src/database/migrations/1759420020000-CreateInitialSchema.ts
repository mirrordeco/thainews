import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Initial schema migration for ThaiNews
 * Creates all tables in correct order respecting foreign key dependencies
 *
 * Table creation order:
 * 1. roles - User role lookup table
 * 2. statuses - User status lookup table
 * 3. users - Core user accounts
 * 4. files - File storage metadata
 * 5. categories - Content categories (with self-reference)
 * 6. tags - Content tags
 * 7. articles - News articles
 * 8. article_tags - Many-to-many junction table
 */
export class CreateInitialSchema1759420020000 implements MigrationInterface {
  name = 'CreateInitialSchema1759420020000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Create roles table (lookup table with integer PK)
    await queryRunner.query(`
      CREATE TABLE "roles" (
        "id" integer PRIMARY KEY,
        "name" character varying(50) NOT NULL UNIQUE,
        "description" text
      )
    `);

    // Create index on roles name
    await queryRunner.query(`
      CREATE INDEX "IDX_roles_name" ON "roles" ("name")
    `);

    // 2. Create statuses table (lookup table with integer PK)
    await queryRunner.query(`
      CREATE TABLE "statuses" (
        "id" integer PRIMARY KEY,
        "name" character varying(50) NOT NULL UNIQUE,
        "description" text
      )
    `);

    // Create index on statuses name
    await queryRunner.query(`
      CREATE INDEX "IDX_statuses_name" ON "statuses" ("name")
    `);

    // 3. Create users table
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "email" character varying(255) NOT NULL UNIQUE,
        "password" character varying(255) NOT NULL,
        "firstName" character varying(100),
        "lastName" character varying(100),
        "photo" character varying,
        "roleId" integer NOT NULL,
        "statusId" integer NOT NULL,
        "hash" character varying,
        "provider" character varying,
        "socialId" character varying,
        "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "deletedAt" timestamp,
        CONSTRAINT "FK_users_roleId" FOREIGN KEY ("roleId")
          REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
        CONSTRAINT "FK_users_statusId" FOREIGN KEY ("statusId")
          REFERENCES "statuses"("id") ON DELETE RESTRICT ON UPDATE CASCADE
      )
    `);

    // Create indexes on users table
    await queryRunner.query(`
      CREATE INDEX "IDX_users_email" ON "users" ("email")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_users_roleId" ON "users" ("roleId")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_users_statusId" ON "users" ("statusId")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_users_provider_socialId" ON "users" ("provider", "socialId")
    `);

    // 4. Create files table
    await queryRunner.query(`
      CREATE TABLE "files" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "originalName" character varying(255) NOT NULL,
        "filename" character varying(255) NOT NULL UNIQUE,
        "mimeType" character varying(100) NOT NULL,
        "size" bigint NOT NULL,
        "path" text NOT NULL,
        "url" text NOT NULL,
        "uploadedById" uuid NOT NULL,
        "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "deletedAt" timestamp,
        CONSTRAINT "FK_files_uploadedById" FOREIGN KEY ("uploadedById")
          REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
      )
    `);

    // Create indexes on files table
    await queryRunner.query(`
      CREATE INDEX "IDX_files_filename" ON "files" ("filename")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_files_uploadedById" ON "files" ("uploadedById")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_files_mimeType" ON "files" ("mimeType")
    `);

    // 5. Create categories table (with self-reference for hierarchical structure)
    await queryRunner.query(`
      CREATE TABLE "categories" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "name" character varying(100) NOT NULL,
        "slug" character varying(150) NOT NULL UNIQUE,
        "description" text,
        "parentId" uuid,
        "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "deletedAt" timestamp,
        CONSTRAINT "FK_categories_parentId" FOREIGN KEY ("parentId")
          REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE
      )
    `);

    // Create indexes on categories table
    await queryRunner.query(`
      CREATE INDEX "IDX_categories_slug" ON "categories" ("slug")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_categories_parentId" ON "categories" ("parentId")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_categories_name" ON "categories" ("name")
    `);

    // 6. Create tags table
    await queryRunner.query(`
      CREATE TABLE "tags" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "name" character varying(50) NOT NULL UNIQUE,
        "slug" character varying(100) NOT NULL UNIQUE,
        "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "deletedAt" timestamp
      )
    `);

    // Create indexes on tags table
    await queryRunner.query(`
      CREATE INDEX "IDX_tags_name" ON "tags" ("name")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_tags_slug" ON "tags" ("slug")
    `);

    // 7. Create articles table
    await queryRunner.query(`
      CREATE TABLE "articles" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "title" character varying(255) NOT NULL,
        "slug" character varying(255) NOT NULL UNIQUE,
        "content" text NOT NULL,
        "excerpt" text,
        "featuredImageId" uuid,
        "categoryId" uuid NOT NULL,
        "authorId" uuid NOT NULL,
        "status" character varying NOT NULL DEFAULT 'draft',
        "publishedAt" timestamp,
        "viewCount" integer NOT NULL DEFAULT 0,
        "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "deletedAt" timestamp,
        CONSTRAINT "FK_articles_featuredImageId" FOREIGN KEY ("featuredImageId")
          REFERENCES "files"("id") ON DELETE SET NULL ON UPDATE CASCADE,
        CONSTRAINT "FK_articles_categoryId" FOREIGN KEY ("categoryId")
          REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
        CONSTRAINT "FK_articles_authorId" FOREIGN KEY ("authorId")
          REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
        CONSTRAINT "CHK_articles_status" CHECK ("status" IN ('draft', 'published', 'archived'))
      )
    `);

    // Create indexes on articles table
    await queryRunner.query(`
      CREATE INDEX "IDX_articles_slug" ON "articles" ("slug")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_articles_categoryId" ON "articles" ("categoryId")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_articles_authorId" ON "articles" ("authorId")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_articles_status" ON "articles" ("status")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_articles_publishedAt" ON "articles" ("publishedAt")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_articles_createdAt" ON "articles" ("createdAt")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_articles_viewCount" ON "articles" ("viewCount")
    `);

    // Create full-text search index on title and content
    await queryRunner.query(`
      CREATE INDEX "IDX_articles_title_fulltext" ON "articles"
      USING gin(to_tsvector('english', "title"))
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_articles_content_fulltext" ON "articles"
      USING gin(to_tsvector('english', "content"))
    `);

    // 8. Create article_tags junction table (many-to-many)
    await queryRunner.query(`
      CREATE TABLE "article_tags" (
        "articleId" uuid NOT NULL,
        "tagId" uuid NOT NULL,
        PRIMARY KEY ("articleId", "tagId"),
        CONSTRAINT "FK_article_tags_articleId" FOREIGN KEY ("articleId")
          REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT "FK_article_tags_tagId" FOREIGN KEY ("tagId")
          REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE CASCADE
      )
    `);

    // Create indexes on article_tags junction table
    await queryRunner.query(`
      CREATE INDEX "IDX_article_tags_articleId" ON "article_tags" ("articleId")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_article_tags_tagId" ON "article_tags" ("tagId")
    `);

    // Enable uuid-ossp extension if not already enabled
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop tables in reverse order to avoid foreign key constraint violations
    await queryRunner.query(`DROP TABLE IF EXISTS "article_tags" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "articles" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "tags" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "categories" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "files" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "statuses" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "roles" CASCADE`);
  }
}
