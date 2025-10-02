# CLAUDE.md - ThaiNews Project Guidelines

## Table of Contents

- [Executive Summary](#executive-summary)
- [Quick Start Guide](#quick-start-guide)
- [Project Context](#project-context)
- [Critical Safety Rules](#critical-safety-rules)
- [Development Environment](#development-environment)
- [Development Workflows](#development-workflows)
- [Context Management & Short Codes](#context-management--short-codes)
- [Technical Reference](#technical-reference)
- [Development Practices](#development-practices)
- [Lessons Learned](#lessons-learned)
- [Troubleshooting](#troubleshooting)
- [Appendices](#appendices)

## Executive Summary

This document provides comprehensive guidelines for an AI assistant working on the ThaiNews project - a modern news platform built with NestJS following Hexagonal Architecture. It establishes safe, efficient, and well-documented workflows to ensure high-quality contributions.

**AI Assistant Responsibilities:**

- Code development and implementation following Hexagonal Architecture
- Testing and quality assurance
- Documentation and session retrospectives
- Following safe and efficient development workflows
- Maintaining project context and history

## Quick Start Guide

### Available Short Codes

- `ccc` - Create context issue and compact the conversation
- `nnn` - Smart planning: Auto-runs `ccc` if no recent context → Create a detailed implementation plan
- `gogogo` - Execute the most recent plan issue step-by-step
- `rrr` - Create a detailed session retrospective
- `lll` - Show current project status
- `ttt` - Run full test suite
- `sss` - Setup tmux development environment

### Initial Setup

```bash
# Check required tools
node --version  # Should be v22 LTS
pnpm --version
docker --version
psql --version  # PostgreSQL 16 LTS
git --version
gh --version    # GitHub CLI
tmux --version

# 1. Clone the repository
git clone [repository-url]
cd thainews

# 2. Install dependencies
pnpm install

# 3. Setup environment variables
cp .env.example .env
# Edit .env with required values

# 4. Setup database
docker-compose up -d postgres
pnpm run migration:run
pnpm run seed:run

# 5. Setup tmux development environment
# Use short code 'sss' for automated setup
```

### Quick Workflow

1. Run `lll` to see the current project status
2. Run `nnn` to analyze the latest issue and create a plan
3. Use `gogogo` to implement the plan

## Project Context

### Project Overview

**Project Name**: ThaiNews  
**Description**: A modern, high-performance news platform built with NestJS following Hexagonal Architecture principles, providing comprehensive news management, multi-language support, and scalable infrastructure.

### Tech Stack

#### Backend Architecture

- **Framework**: NestJS with Hexagonal Architecture
- **Runtime**: Node.js 22 LTS
- **Language**: TypeScript (strict mode)
- **Database**: PostgreSQL 16 LTS with TypeORM
- **HTTP Server**: Fastify (high-performance)
- **Authentication**: JWT with Passport
- **File Storage**: Local + Amazon S3
- **Email**: Nodemailer with templates
- **Documentation**: Swagger/OpenAPI

#### Infrastructure & DevOps

- **Containerization**: Docker & Docker Compose
- **CI/CD**: GitHub Actions
- **Testing**: Jest (unit & e2e)
- **Code Quality**: ESLint, Prettier, Husky
- **Monitoring**: Health checks, logging

### Core Features

- **News Management**: Full CRUD for articles with categories, tags, and authors
- **Authentication System**: Email/password + social login (Apple, Facebook, Google, LINE)
- **Multi-language Support**: Thai/English with nestjs-i18n
- **File Management**: Image upload with optimization and CDN support
- **Search System**: Full-text search with PostgreSQL
- **Admin Dashboard**: Complete content management system
- **API Documentation**: Auto-generated Swagger docs
- **Performance**: Caching, pagination, query optimization

### Architecture Layers

```text
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                       │
│         (Controllers, DTOs, Swagger, Validation)           │
├─────────────────────────────────────────────────────────────┤
│                   Application Layer                         │
│              (Services, Use Cases, Business Rules)         │
├─────────────────────────────────────────────────────────────┤
│                     Domain Layer                            │
│          (Entities, Value Objects, Domain Events)          │
├─────────────────────────────────────────────────────────────┤
│                  Infrastructure Layer                       │
│     (Repositories, External APIs, File Storage, Email)     │
└─────────────────────────────────────────────────────────────┘
```

## Critical Safety Rules

### 1. Version Control Safety

- ALWAYS use nazt/thainews fork for all operations
- NEVER create issues/PRs on upstream repositories without permission
- All GitHub operations should target --repo nazt/thainews

### 2. No Force Flags

- NEVER use `-f` or `--force` flags with any commands
- Always use safe, non-destructive command options
- If a command requires confirmation, handle it appropriately without forcing

### 3. Git Safety

- Never use `git push --force` or `git push -f`
- Never use `git checkout -f`
- Never use `git clean -f`
- Always use safe git operations that preserve history

### 4. Pull Request Safety

⚠️ **NEVER MERGE PULL REQUESTS WITHOUT EXPLICIT USER PERMISSION**

- Never use `gh pr merge` unless explicitly instructed by the user
- Always wait for user review and approval before any merge

### 5. File System Safety

- Never use `rm -rf` - use `rm -i` for interactive confirmation
- Always confirm before deleting files
- Use safe file operations that can be reversed

### 6. Package Management Safety

- Never use `pnpm install --force`
- Never use `pnpm update` without specifying packages
- Always review lockfile changes before committing

### 7. Database Safety

- Always backup before running destructive migrations
- Never drop databases or tables without confirmation
- Use transactions for data modifications
- Test migrations in development first

### 8. General Principles

- Prioritize safety and reversibility in all operations
- Ask for confirmation when performing potentially destructive actions
- Explain the implications of commands before executing them
- Use verbose options to show what commands are doing

## Development Environment

### Environment Variables

```env
# Application
NODE_ENV=development
APP_PORT=3000
APP_NAME="ThaiNews"
API_PREFIX=api
APP_FALLBACK_LANGUAGE=th
APP_HEADER_LANGUAGE=x-custom-lang

# Database
DATABASE_TYPE=postgres
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=thainews
DATABASE_PASSWORD=secret
DATABASE_NAME=thainews
DATABASE_SYNCHRONIZE=false
DATABASE_MAX_CONNECTIONS=100
DATABASE_SSL_ENABLED=false

# Auth
AUTH_JWT_SECRET=secret-key
AUTH_JWT_TOKEN_EXPIRES_IN=15m
AUTH_REFRESH_SECRET=refresh-secret
AUTH_REFRESH_TOKEN_EXPIRES_IN=3650d

# File Upload
FILE_DRIVER=local
ACCESS_KEY_ID=
SECRET_ACCESS_KEY=
AWS_S3_REGION=
AWS_DEFAULT_S3_BUCKET=

# Mail
MAIL_HOST=localhost
MAIL_PORT=1025
MAIL_USER=
MAIL_PASSWORD=
MAIL_DEFAULT_EMAIL=noreply@thainews.com
MAIL_DEFAULT_NAME=ThaiNews
```

### Pre-push Checklist

- [ ] Run `pnpm run lint` - No linting errors
- [ ] Run `pnpm run test` - All unit tests pass
- [ ] Run `pnpm run test:e2e` - All e2e tests pass
- [ ] Run `pnpm run build` - Build succeeds
- [ ] Verify migrations work: `pnpm run migration:run`
- [ ] Check for TypeScript errors: `pnpm run typecheck`
- [ ] Test affected API endpoints with Swagger
- [ ] Verify no breaking changes to existing APIs

## Development Workflows

### Starting a New Feature

```bash
# 1. Update main branch
git checkout main && git pull

# 2. Create a detailed issue using gh CLI (correct format)
gh issue create \
  --title "feat: Article recommendation system" \
  --label "enhancement" \
  --label "feature" \
  --body "## Overview
Implement an intelligent article recommendation system based on user reading history and article similarity.

## Current State
- Basic article display without personalization
- No tracking of user reading behavior

## Proposed Solution
- Track article views and reading time
- Implement content-based filtering using tags and categories
- Add collaborative filtering for logged-in users
- Cache recommendations for performance

## Technical Details
- New entities: UserReadHistory, ArticleSimilarity
- Services: RecommendationService, TrackingService
- Endpoints: GET /api/v1/articles/recommendations
- Database: New tables with proper indexes

## Acceptance Criteria
- [ ] Track user article views
- [ ] Generate personalized recommendations
- [ ] Non-logged users get popular articles
- [ ] Performance: <100ms response time
- [ ] Unit tests with >80% coverage
- [ ] E2E tests for recommendation flow"
```

### Implementation Workflow

```bash
# 1. Create a branch from the issue
git checkout -b feat/article-recommendations

# 2. Follow Hexagonal Architecture structure
# Create in this order:
# - Domain entities
# - Repository ports (interfaces)
# - Use cases/services
# - Infrastructure implementations
# - Controllers and DTOs

# 3. Test thoroughly
pnpm run test:watch # During development
ttt # Run full test suite before commit

# 4. Commit with descriptive message
git add -A
git commit -m "feat: Add article recommendation system

- What: Implement content-based and collaborative filtering
- Why: Improve user engagement and content discovery
- Impact: New API endpoints, database tables for tracking

Closes #123"

# 5. Push and create PR
git push -u origin feat/article-recommendations
gh pr create --title "feat: Article recommendation system" --body "Fixes #123

## Changes
- Added recommendation algorithm based on tags and reading history
- New endpoints for personalized recommendations
- Caching layer for performance

## Testing
- Unit tests for recommendation logic
- E2E tests for API endpoints
- Performance tested with 1000+ articles"

# 6. ⚠️ WAIT for review - DO NOT merge yourself
```

## Context Management & Short Codes

### Context Workflow (ccc → nnn)

The `ccc` → `nnn` workflow uses a two-issue pattern:

- **Context Issues (`ccc`)**: Preserve session state and context
- **Task Issues (`nnn`)**: Contain actual implementation plans

### Short Code: `ccc`

Purpose: Save the current session state and context

1. Gather Information:

   ```bash
   git status --porcelain
   git log --oneline -5
   docker ps
   pnpm run migration:show
   ```

2. Create GitHub Context Issue with ThaiNews-specific template:

   ```bash
   gh issue create \
     --title "Context: $(date +'%Y-%m-%d %H:%M') - Current State" \
     --label "context" \
     --body "## Session Context

   ### Current Branch
   $(git branch --show-current)

   ### Git Status
   \`\`\`
   $(git status --porcelain)
   \`\`\`

   ### Recent Commits
   \`\`\`
   $(git log --oneline -5)
   \`\`\`

   ### Services Running
   \`\`\`
   $(docker ps --format 'table {{.Names}}\t{{.Status}}')
   \`\`\`

   ### Key Discoveries
   - [Add discoveries here]

   ### Next Steps
   - [Add next steps here]"
   ```

3. Compact Conversation: `/compact`

### Short Code: `nnn`

Purpose: Create implementation plan with Hexagonal Architecture considerations

1. Check for Recent Context (auto-runs `ccc` if missing)
2. Analyze codebase structure:
   - Domain entities and business rules
   - Existing services and use cases
   - Infrastructure implementations
   - API endpoints and DTOs
3. Create Comprehensive Plan following architecture layers
4. Include migration and seeding requirements

### Short Code: `gogogo`

Execute implementation following Hexagonal Architecture:

1. Start with domain layer changes
2. Update repository interfaces
3. Implement infrastructure adapters
4. Create/update services
5. Add controllers and DTOs
6. Write tests at each layer

### Short Code: `rrr`

Create retrospective with architecture insights:

- Document architectural decisions
- Note any deviations from Hexagonal principles
- Capture performance optimizations
- Record database schema changes

## Technical Reference

### Project Structure

```text
src/
├── common/                 # Shared utilities and base classes
├── config/                # Configuration modules
├── database/             # Database configuration and migrations
│   ├── migrations/       # TypeORM migrations
│   └── seeds/           # Database seeders
├── i18n/                # Internationalization files
│   ├── en/             # English translations
│   └── th/             # Thai translations
├── modules/             # Feature modules (singular naming)
│   ├── article/        # Article management
│   │   ├── domain/     # Entities and business logic
│   │   ├── dto/       # Data transfer objects
│   │   ├── infrastructure/  # Repository implementations
│   │   └── article.controller.ts
│   ├── auth/          # Authentication module
│   ├── category/      # Category management
│   ├── file/          # File upload handling
│   └── user/          # User management
├── utils/              # Utility functions
└── main.ts            # Application entry point
```

### Naming Conventions

#### Module Structure (Always Singular)

- Module directories: `user/`, `article/`, `category/`
- File names: `article.service.ts`, `user.controller.ts`
- Class names: `ArticleService`, `UserController`

#### Database Naming

- Entities: `article.entity.ts` (TypeORM)
- Mappers: `article.mapper.ts`
- Ports: `article.repository.port.ts`
- Adapters: `article.typeorm.repository.ts`

#### API Endpoints

- Controllers: Singular resources `/api/v1/article`, `/api/v1/user`
- RESTful verbs with singular resources

### Common Commands

```bash
# Development
pnpm run start:dev      # Start with hot reload
pnpm run build         # Build for production
pnpm run start:prod    # Start production build

# Database
pnpm run migration:create  # Create new migration
pnpm run migration:run     # Run pending migrations
pnpm run migration:revert  # Revert last migration
pnpm run seed:run         # Run database seeders

# Testing
pnpm run test            # Run unit tests
pnpm run test:e2e        # Run e2e tests
pnpm run test:cov        # Generate coverage report

# Code Quality
pnpm run lint            # Run ESLint
pnpm run format          # Format with Prettier

# Docker
docker-compose up -d      # Start all services
docker-compose logs -f    # View logs
docker-compose down       # Stop all services

# GitHub Issues (Correct Format)
gh issue create --title "Title" --label "bug" --label "priority-high"
gh issue list --label "feature"
gh issue view 123
```

## Development Practices

### Code Style Guidelines

- Follow TypeScript strict mode rules
- Use dependency injection for all services
- Implement repository pattern for data access
- Keep controllers thin - business logic in services
- Use DTOs for request/response validation
- Write comprehensive JSDoc comments
- Follow RESTful API design principles

### Commit Message Format

```text
[type]: [brief description]

- What: [specific changes]
- Why: [motivation]
- Impact: [affected areas]

Closes #[issue-number]
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`

### Testing Strategy

1. **Unit Tests**: Test services and domain logic in isolation
2. **Integration Tests**: Test repository implementations
3. **E2E Tests**: Test complete API flows
4. **Performance Tests**: Ensure query optimization

### Error Handling

- Use NestJS built-in exception filters
- Create custom exceptions for domain errors
- Implement proper HTTP status codes
- Log errors with context information
- Return consistent error responses

## Lessons Learned

### Architecture Insights

- **Pattern**: Separate domain logic from infrastructure for better testability
- **Pattern**: Use mappers to convert between layers
- **Anti-Pattern**: Putting business logic in controllers
- **Pattern**: Create thin vertical slices for features

### Performance Optimizations

- **Pattern**: Use database indexes for frequent queries
- **Pattern**: Implement query result caching
- **Pattern**: Use pagination for list endpoints
- **Discovery**: Connection pooling significantly improves performance

### Common Pitfalls

- Forgetting to run migrations after pulling changes
- Not updating DTOs when changing entity properties
- Missing translations for new features
- Circular dependencies between modules

### Effective Practices

- Start with domain entities when implementing features
- Write tests alongside implementation
- Use transactions for multi-step operations
- Document complex business logic

## Troubleshooting

### Database Issues

```bash
# Reset database
docker-compose down -v
docker-compose up -d postgres
pnpm run migration:run
pnpm run seed:run

# Check migration status
pnpm run migration:show
```

### Build Errors

```bash
# Clear build cache
rm -rf dist
pnpm run build

# Check for TypeScript errors
pnpm run typecheck
```

### Test Failures

```bash
# Run specific test file
pnpm run test -- article.service.spec.ts

# Debug e2e tests
pnpm run test:e2e -- --verbose
```

## Appendices

### Glossary

- **DTO**: Data Transfer Object - validates input/output
- **Entity**: Domain model representing business concept
- **Repository**: Data access abstraction
- **Use Case**: Business operation or workflow
- **Port**: Interface defining contracts
- **Adapter**: Implementation of a port

### Quick Commands Reference

```bash
# Development
pnpm start:dev         # Start development server
gh issue create        # Create GitHub issue
gh pr create          # Create pull request

# Testing
ttt                   # Run full test suite
pnpm test:watch       # Run tests in watch mode

# Database
pnpm migration:create  # Create new migration
pnpm migration:run     # Apply migrations

# Project Status
lll                   # View project status
ccc                   # Create context issue
nnn                   # Create plan issue
gogogo                # Execute implementation
rrr                   # Create retrospective
```

### External Resources

- [NestJS Documentation](https://docs.nestjs.com)
- [TypeORM Documentation](https://typeorm.io)
- [Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/)
- [PostgreSQL 16 Docs](https://www.postgresql.org/docs/16/)

---

**Last Updated**: October 2025  
**Version**: 1.0.0  
**Maintainer**: ThaiNews Development Team
