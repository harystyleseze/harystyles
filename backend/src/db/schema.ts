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
