# 04 — Database Schema

> PostgreSQL 18.1 with Drizzle ORM. Single `posts` table with discriminators. No over-engineering.

---

## Entity Relationship Diagram

```
┌──────────┐       ┌──────────────┐       ┌──────────┐
│  users   │       │    posts     │       │   tags   │
│──────────│       │──────────────│       │──────────│
│ id (PK)  │       │ id (PK)      │       │ id (PK)  │
│ email    │       │ pillar       │       │ name     │
│ password │       │ content_type │       │ slug     │
│ name     │       │ category     │       │          │
│          │       │ title        │       └────┬─────┘
└──────────┘       │ slug         │            │
                   │ content      │       ┌────┴─────┐
┌──────────┐       │ excerpt      │       │post_tags │
│  media   │       │ cover_image  │       │──────────│
│──────────│       │ status       │       │ post_id  │
│ id (PK)  │       │ featured     │───────│ tag_id   │
│ filename │       │ reading_time │       └──────────┘
│ mime_type│       │ published_at │
│ size     │       │ author_id    │───── users.id
│ key      │       │              │
│ alt_text │       └──────────────┘
└──────────┘

┌───────────────┐
│  subscribers  │
│───────────────│
│ id (PK)       │
│ email         │
│ pillar        │
│ confirmed     │
│ created_at    │
└───────────────┘
```

---

## Tables

### `users`

Admin users only. Single admin or small team.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique identifier |
| `email` | `varchar(255)` | UNIQUE, NOT NULL | Login email |
| `password_hash` | `text` | NOT NULL | Argon2id hash |
| `name` | `varchar(100)` | NOT NULL | Display name |
| `created_at` | `timestamp with time zone` | NOT NULL, default `now()` | Account creation |
| `updated_at` | `timestamp with time zone` | NOT NULL, default `now()` | Last update |

---

### `posts`

All content — essays, poems, and articles — lives in a single table. Discriminated by `pillar`, `content_type`, and `category`.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique identifier |
| `pillar` | `pillar_enum` | NOT NULL | `'iwrite'` or `'imind'` |
| `content_type` | `content_type_enum` | NOT NULL | `'essay'`, `'poem'`, or `'article'` |
| `category` | `category_enum` | NULL | `'ai'`, `'startups'`, `'systems'` (required when pillar = `imind`) |
| `title` | `varchar(300)` | NOT NULL | Post title |
| `slug` | `varchar(300)` | UNIQUE, NOT NULL | URL-safe identifier |
| `content` | `text` | NOT NULL | Markdown content body |
| `excerpt` | `text` | NOT NULL | Short summary (displayed in cards/lists) |
| `cover_image_url` | `text` | NULL | MinIO URL for cover image |
| `status` | `status_enum` | NOT NULL, default `'draft'` | `'draft'` or `'published'` |
| `featured` | `boolean` | NOT NULL, default `false` | Show in featured section |
| `reading_time_minutes` | `integer` | NOT NULL, default `1` | Estimated read time |
| `published_at` | `timestamp with time zone` | NULL | When published (set on first publish) |
| `author_id` | `uuid` | FK → `users.id`, NOT NULL | Author reference |
| `created_at` | `timestamp with time zone` | NOT NULL, default `now()` | Creation time |
| `updated_at` | `timestamp with time zone` | NOT NULL, default `now()` | Last modification |

**Indexes:**

| Index | Columns | Type | Purpose |
|---|---|---|---|
| `idx_posts_pillar_status` | `pillar`, `status` | btree | Filter published posts by pillar |
| `idx_posts_slug` | `slug` | unique btree | Fast slug lookup |
| `idx_posts_category` | `category` | btree (where not null) | Category filtering for imind |
| `idx_posts_content_type` | `content_type` | btree | Content type filtering |
| `idx_posts_published_at` | `published_at` | btree (desc, nulls last) | Chronological ordering |
| `idx_posts_featured` | `featured`, `pillar` | btree (where featured = true) | Featured posts query |

**Check constraints:**

```sql
-- If pillar is 'imind', category must not be null
-- If pillar is 'iwrite', content_type must be 'essay' or 'poem'
-- If pillar is 'imind', content_type must be 'article'
```

---

### `tags`

Reusable tags across both pillars.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique identifier |
| `name` | `varchar(100)` | UNIQUE, NOT NULL | Display name |
| `slug` | `varchar(100)` | UNIQUE, NOT NULL | URL-safe identifier |
| `created_at` | `timestamp with time zone` | NOT NULL, default `now()` | Creation time |

---

### `post_tags`

Many-to-many junction table.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `post_id` | `uuid` | FK → `posts.id` ON DELETE CASCADE, NOT NULL | Post reference |
| `tag_id` | `uuid` | FK → `tags.id` ON DELETE CASCADE, NOT NULL | Tag reference |

**Primary key:** `(post_id, tag_id)` — composite.

---

### `media`

Tracks files uploaded to MinIO.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique identifier |
| `filename` | `varchar(255)` | NOT NULL | Stored filename (sanitized) |
| `original_name` | `varchar(255)` | NOT NULL | Original upload filename |
| `mime_type` | `varchar(100)` | NOT NULL | File MIME type |
| `size_bytes` | `integer` | NOT NULL | File size in bytes |
| `storage_key` | `text` | UNIQUE, NOT NULL | MinIO object key (path in bucket) |
| `url` | `text` | NOT NULL | Full URL to access the file |
| `alt_text` | `varchar(500)` | NULL | Alt text for accessibility |
| `uploaded_by` | `uuid` | FK → `users.id`, NOT NULL | Who uploaded |
| `uploaded_at` | `timestamp with time zone` | NOT NULL, default `now()` | Upload time |

---

### `subscribers`

Email subscribers for newsletters. Stored locally (no external email API).

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique identifier |
| `email` | `varchar(255)` | NOT NULL | Subscriber email |
| `pillar` | `pillar_enum` | NOT NULL | Which pillar they subscribed to |
| `confirmed` | `boolean` | NOT NULL, default `false` | Email confirmed |
| `created_at` | `timestamp with time zone` | NOT NULL, default `now()` | Subscription time |

**Unique constraint:** `(email, pillar)` — one subscription per pillar per email.

---

## Enums

```sql
CREATE TYPE pillar_enum AS ENUM ('iwrite', 'imind');
CREATE TYPE content_type_enum AS ENUM ('essay', 'poem', 'article');
CREATE TYPE category_enum AS ENUM ('ai', 'startups', 'systems');
CREATE TYPE status_enum AS ENUM ('draft', 'published');
```

---

## Drizzle Schema (TypeScript)

```typescript
// backend/src/db/schema.ts

import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  text,
  boolean,
  integer,
  timestamp,
  primaryKey,
  uniqueIndex,
  index,
  check,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

// Enums
export const pillarEnum = pgEnum('pillar_enum', ['iwrite', 'imind']);
export const contentTypeEnum = pgEnum('content_type_enum', ['essay', 'poem', 'article']);
export const categoryEnum = pgEnum('category_enum', ['ai', 'startups', 'systems']);
export const statusEnum = pgEnum('status_enum', ['draft', 'published']);

// Users
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  passwordHash: text('password_hash').notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// Posts
export const posts = pgTable('posts', {
  id: uuid('id').primaryKey().defaultRandom(),
  pillar: pillarEnum('pillar').notNull(),
  contentType: contentTypeEnum('content_type').notNull(),
  category: categoryEnum('category'),
  title: varchar('title', { length: 300 }).notNull(),
  slug: varchar('slug', { length: 300 }).unique().notNull(),
  content: text('content').notNull(),
  excerpt: text('excerpt').notNull(),
  coverImageUrl: text('cover_image_url'),
  status: statusEnum('status').default('draft').notNull(),
  featured: boolean('featured').default(false).notNull(),
  readingTimeMinutes: integer('reading_time_minutes').default(1).notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  authorId: uuid('author_id').references(() => users.id).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index('idx_posts_pillar_status').on(table.pillar, table.status),
  index('idx_posts_category').on(table.category),
  index('idx_posts_content_type').on(table.contentType),
  index('idx_posts_published_at').on(table.publishedAt),
  index('idx_posts_featured').on(table.featured, table.pillar),
  check('chk_imind_category', sql`pillar != 'imind' OR category IS NOT NULL`),
  check('chk_iwrite_type', sql`pillar != 'iwrite' OR content_type IN ('essay', 'poem')`),
  check('chk_imind_type', sql`pillar != 'imind' OR content_type = 'article'`),
]);

// Tags
export const tags = pgTable('tags', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 100 }).unique().notNull(),
  slug: varchar('slug', { length: 100 }).unique().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// Post Tags (junction)
export const postTags = pgTable('post_tags', {
  postId: uuid('post_id').references(() => posts.id, { onDelete: 'cascade' }).notNull(),
  tagId: uuid('tag_id').references(() => tags.id, { onDelete: 'cascade' }).notNull(),
}, (table) => [
  primaryKey({ columns: [table.postId, table.tagId] }),
]);

// Media
export const media = pgTable('media', {
  id: uuid('id').primaryKey().defaultRandom(),
  filename: varchar('filename', { length: 255 }).notNull(),
  originalName: varchar('original_name', { length: 255 }).notNull(),
  mimeType: varchar('mime_type', { length: 100 }).notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  storageKey: text('storage_key').unique().notNull(),
  url: text('url').notNull(),
  altText: varchar('alt_text', { length: 500 }),
  uploadedBy: uuid('uploaded_by').references(() => users.id).notNull(),
  uploadedAt: timestamp('uploaded_at', { withTimezone: true }).defaultNow().notNull(),
});

// Subscribers
export const subscribers = pgTable('subscribers', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull(),
  pillar: pillarEnum('pillar').notNull(),
  confirmed: boolean('confirmed').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  uniqueIndex('idx_subscribers_email_pillar').on(table.email, table.pillar),
]);
```

---

## Seed Script

The seed script creates the initial admin user. Run once during first deployment.

```typescript
// backend/src/db/seed.ts
// Creates admin user with hashed password from environment variables
// ENV: ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME
```

---

## Migration Strategy

- Drizzle Kit generates SQL migrations from schema changes
- Migrations run automatically on backend startup in production
- Migration files are committed to version control
- Rollback: Drizzle Kit does not auto-rollback; manual SQL scripts if needed

```bash
# Generate migration
npx drizzle-kit generate

# Apply migrations
npx drizzle-kit migrate

# Open Drizzle Studio (development only)
npx drizzle-kit studio
```
