# ThaiNews Database Migration & Seed Guide

Quick reference guide for setting up the ThaiNews database.

## Quick Start

```bash
# 1. Start PostgreSQL
docker-compose up -d postgres

# 2. Run migrations
pnpm run migration:run

# 3. Seed database
pnpm run seed:run

# 4. Verify
pnpm run migration:show
```

## Available Commands

### Migrations

```bash
# Run pending migrations
pnpm run migration:run

# Show migration status
pnpm run migration:show

# Revert last migration
pnpm run migration:revert

# Generate migration from entities
pnpm run migration:generate src/database/migrations/MigrationName

# Create empty migration
pnpm run migration:create src/database/migrations/MigrationName
```

### Seeds

```bash
# Run all seeds
pnpm run seed:run
```

## Default Test Accounts

After seeding, you can login with these accounts:

| Email | Password | Role |
|-------|----------|------|
| admin@thainews.com | Admin@123 | Admin |
| editor@thainews.com | Editor@123 | Editor |
| viewer@thainews.com | Viewer@123 | Viewer |

## Database Schema

### Tables Created (in order)

1. **roles** - User role definitions
2. **statuses** - User status definitions
3. **users** - User accounts
4. **files** - Uploaded file metadata
5. **categories** - Content categories (hierarchical)
6. **tags** - Content tags
7. **articles** - News articles
8. **article_tags** - Article-tag junction table

### Key Features

- UUID primary keys (except roles/statuses)
- Soft delete support (deletedAt column)
- Full-text search on articles
- Comprehensive indexes for performance
- Foreign key constraints with CASCADE rules

## Sample Data Seeded

- 3 Roles (Admin, Editor, Viewer)
- 2 Statuses (Active, Inactive)
- 5 User accounts
- 20 Categories (10 main + 10 subcategories)
- 40+ Tags
- 15 Articles (mix of published and draft)

## Troubleshooting

### Reset Database Completely

```bash
# Stop and remove all containers and volumes
docker-compose down -v

# Start fresh
docker-compose up -d postgres

# Wait for startup
sleep 5

# Run migrations and seeds
pnpm run migration:run && pnpm run seed:run
```

### Check Database Contents

```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U thainews -d thainews

# List tables
\dt

# Check record counts
SELECT 'users' as table, COUNT(*) FROM users
UNION ALL SELECT 'articles', COUNT(*) FROM articles
UNION ALL SELECT 'categories', COUNT(*) FROM categories
UNION ALL SELECT 'tags', COUNT(*) FROM tags;

# Exit
\q
```

### Verify Seeds Ran Successfully

```bash
# Should see 5 users
docker-compose exec postgres psql -U thainews -d thainews -c "SELECT email, role_id FROM users;"

# Should see 15 articles
docker-compose exec postgres psql -U thainews -d thainews -c "SELECT title, status FROM articles;"
```

## Environment Variables

Ensure these are set in `.env`:

```env
DATABASE_TYPE=postgres
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=thainews
DATABASE_PASSWORD=secret
DATABASE_NAME=thainews
DATABASE_SYNCHRONIZE=false  # Important: Always false!
DATABASE_MAX_CONNECTIONS=100
DATABASE_SSL_ENABLED=false
```

## Common Errors

### "relation already exists"
- Migration already ran. Check with `pnpm run migration:show`
- Revert if needed: `pnpm run migration:revert`

### "duplicate key value violates unique constraint"
- Seeds are idempotent - this is normal when running multiple times
- Seeds skip existing records

### "password authentication failed"
- Check DATABASE_USERNAME and DATABASE_PASSWORD in .env
- Verify PostgreSQL user exists

### "database does not exist"
- Create database: `docker-compose exec postgres psql -U postgres -c "CREATE DATABASE thainews;"`

## For More Details

See complete documentation: `/src/database/README.md`

---

**Quick Command Reference:**
- Start DB: `docker-compose up -d postgres`
- Migrate: `pnpm run migration:run`
- Seed: `pnpm run seed:run`
- Reset: `docker-compose down -v && docker-compose up -d postgres && pnpm run migration:run && pnpm run seed:run`
