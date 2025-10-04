# Database Migrations & Seeds

This directory contains database migrations and seed files for the ThaiNews project.

## Overview

- **migrations/**: TypeORM migration files for schema changes
- **seeds/**: Database seed files for initial data population
- **data-source.ts**: TypeORM DataSource configuration

## Database Schema

The database follows a hierarchical structure with proper foreign key relationships:

```
roles (lookup table)
  └─> users
       ├─> files (uploaded by user)
       └─> articles (authored by user)
            ├─> category
            ├─> featuredImage (file)
            └─> tags (many-to-many via article_tags)

statuses (lookup table)
  └─> users

categories (self-referencing for hierarchy)
  ├─> parent category (self-reference)
  └─> articles

tags
  └─> articles (many-to-many via article_tags)
```

## Tables Created

### 1. Lookup Tables
- **roles**: User roles (Admin, Editor, Viewer)
- **statuses**: User statuses (Active, Inactive)

### 2. Core Tables
- **users**: User accounts with authentication
- **files**: File metadata (local or S3 storage)
- **categories**: Content categories (hierarchical)
- **tags**: Content tags (flat structure)
- **articles**: News articles with full-text search
- **article_tags**: Junction table for article-tag relationships

## Key Features

### Indexes
- Primary keys: UUID (except roles/statuses which use integers)
- Foreign key indexes for relationships
- Full-text search indexes on article title and content
- Indexes on frequently queried columns (slug, email, status, etc.)

### Constraints
- Foreign keys with CASCADE/RESTRICT rules
- UNIQUE constraints on emails, slugs, filenames
- CHECK constraint on article status enum

### Soft Deletes
- All tables (except junction tables) support soft delete via `deletedAt` column

### Timestamps
- `createdAt`: Automatically set on creation
- `updatedAt`: Automatically updated on modification
- `deletedAt`: Set when soft deleted

## Running Migrations

### Create a New Migration

```bash
# Generate migration from entity changes
pnpm run migration:generate src/database/migrations/MigrationName

# Create empty migration
pnpm run migration:create src/database/migrations/MigrationName
```

### Run Migrations

```bash
# Run all pending migrations
pnpm run migration:run

# Show migration status
pnpm run migration:show

# Revert last migration
pnpm run migration:revert
```

## Running Seeds

### Seed Database

```bash
# Run all seeds in order
pnpm run seed:run
```

### Seed Execution Order

Seeds run in this order (respecting foreign key dependencies):

1. **1-role-status.seed.ts**: Roles and statuses
2. **2-user.seed.ts**: User accounts
3. **3-category.seed.ts**: Categories (with hierarchy)
4. **4-tag.seed.ts**: Tags
5. **5-article.seed.ts**: Articles with relationships

### Default Users Created

The seed process creates these test accounts:

| Email | Password | Role |
|-------|----------|------|
| admin@thainews.com | Admin@123 | Admin |
| editor@thainews.com | Editor@123 | Editor |
| viewer@thainews.com | Viewer@123 | Viewer |
| john.doe@thainews.com | Password@123 | Editor |
| jane.smith@thainews.com | Password@123 | Editor |

### Seed Data Summary

- **Roles**: 3 (Admin, Editor, Viewer)
- **Statuses**: 2 (Active, Inactive)
- **Users**: 5 accounts
- **Categories**: 10 main + 10 subcategories
- **Tags**: 40+ tags
- **Articles**: 15 sample articles (published and draft)

## Complete Setup Process

### 1. Prerequisites

```bash
# Ensure PostgreSQL is running
docker-compose up -d postgres

# Or if using local PostgreSQL
psql --version  # Should be PostgreSQL 16
```

### 2. Configure Environment

```bash
# Copy environment file
cp .env.example .env

# Edit database connection settings
DATABASE_TYPE=postgres
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=thainews
DATABASE_PASSWORD=secret
DATABASE_NAME=thainews
DATABASE_SYNCHRONIZE=false  # Always false for production-like environments
```

### 3. Create Database

```bash
# Connect to PostgreSQL
psql -U postgres -h localhost

# Create database
CREATE DATABASE thainews;
CREATE USER thainews WITH PASSWORD 'secret';
GRANT ALL PRIVILEGES ON DATABASE thainews TO thainews;
\q
```

### 4. Run Migrations

```bash
# Run all pending migrations
pnpm run migration:run

# Verify migrations
pnpm run migration:show
```

Expected output:
```
[X] CreateInitialSchema1759420020000
```

### 5. Seed Database

```bash
# Run all seeds
pnpm run seed:run
```

Expected output:
```
====================================
Starting Database Seeding Process
====================================

Connecting to database...
✓ Database connection established

Seeding roles and statuses...
  ✓ Created role: Admin (ID: 1)
  ✓ Created role: Editor (ID: 2)
  ✓ Created role: Viewer (ID: 3)
  ✓ Created status: Active (ID: 1)
  ✓ Created status: Inactive (ID: 2)
Roles and statuses seeded successfully!

Seeding users...
  ✓ Created user: admin@thainews.com (Admin User)
  ✓ Created user: editor@thainews.com (Editor User)
  ...
Users seeded successfully!

Seeding categories...
  ✓ Created category: Politics
  ✓ Created category: Business
  ...
Categories seeded successfully!

Seeding tags...
  ✓ Created tag: Breaking News
  ✓ Created tag: Trending
  ...
Tags seeded successfully!

Seeding articles...
  ✓ Created article: Thailand Economy Shows Strong Recovery in Q4 2025 (published)
  ✓ Created article: New AI Technology Revolutionizes Healthcare Diagnostics (published)
  ...
Articles seeded successfully! Created 15 new articles.

====================================
Database Seeding Completed Successfully!
====================================
```

### 6. Verify Database

```bash
# Connect to database
psql -U thainews -d thainews -h localhost

# Check tables
\dt

# Check user count
SELECT COUNT(*) FROM users;

# Check article count
SELECT COUNT(*) FROM articles;

# Exit
\q
```

## Reset Database

To completely reset the database:

```bash
# Stop database
docker-compose down

# Remove volumes (WARNING: This deletes all data)
docker-compose down -v

# Start fresh database
docker-compose up -d postgres

# Wait for PostgreSQL to start
sleep 5

# Run migrations
pnpm run migration:run

# Run seeds
pnpm run seed:run
```

## Troubleshooting

### Migration Errors

**Error: "relation already exists"**
```bash
# Check which migrations have run
pnpm run migration:show

# If needed, manually revert
pnpm run migration:revert
```

**Error: "Cannot find module"**
```bash
# Ensure dependencies are installed
pnpm install

# Rebuild TypeScript
pnpm run build
```

### Seed Errors

**Error: "duplicate key value violates unique constraint"**
- Seeds are idempotent and will skip existing records
- This is normal if running seeds multiple times

**Error: "cannot insert into table - foreign key constraint"**
- Ensure migrations have run successfully
- Check seed execution order (should run in numbered order)

### Connection Errors

**Error: "password authentication failed"**
```bash
# Check .env file database credentials
# Ensure PostgreSQL user exists with correct password
```

**Error: "database does not exist"**
```bash
# Create database manually
psql -U postgres -h localhost -c "CREATE DATABASE thainews;"
```

## Migration Best Practices

1. **Never edit existing migrations** - Create new migrations for changes
2. **Test migrations** - Always test in development before production
3. **Use transactions** - Migrations should be atomic
4. **Backup before production migrations** - Always backup production data
5. **Version control** - Commit migrations to git
6. **Down migrations** - Always implement proper down() methods

## Additional Resources

- [TypeORM Migrations Documentation](https://typeorm.io/migrations)
- [PostgreSQL 16 Documentation](https://www.postgresql.org/docs/16/)
- [NestJS Database Guide](https://docs.nestjs.com/techniques/database)

---

**Last Updated**: October 2025
**Database Version**: 1.0.0
**Initial Migration**: CreateInitialSchema1759420020000
