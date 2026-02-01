import { and, count, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { posts, postTags, tags } from '../db/schema.js';
import { slugify, generateUniqueSlug, calculateReadingTime } from '../lib/slug.js';
import type { CreatePostInput, UpdatePostInput, ListPostsQuery } from '../validators/post.validator.js';
import type { Pillar } from '../types/index.js';

export async function listPosts(query: ListPostsQuery & { pillar?: Pillar; publicOnly?: boolean }) {
  const { page, limit, pillar, status, contentType, category, tag, featured, search, publicOnly } = query;
  const offset = (page - 1) * limit;

  const conditions = [];

  if (publicOnly) {
    conditions.push(eq(posts.status, 'published'));
  }
  if (pillar) conditions.push(eq(posts.pillar, pillar));
  if (status) conditions.push(eq(posts.status, status));
  if (contentType) conditions.push(eq(posts.contentType, contentType));
  if (category) conditions.push(eq(posts.category, category));
  if (featured !== undefined) conditions.push(eq(posts.featured, featured));
  if (search) {
    conditions.push(
      or(
        ilike(posts.title, `%${search}%`),
        ilike(posts.excerpt, `%${search}%`)
      )!
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  // If filtering by tag, join through postTags
  let query_builder;
  if (tag) {
    query_builder = db
      .select({
        id: posts.id,
        pillar: posts.pillar,
        contentType: posts.contentType,
        category: posts.category,
        title: posts.title,
        slug: posts.slug,
        excerpt: posts.excerpt,
        coverImageUrl: posts.coverImageUrl,
        status: posts.status,
        featured: posts.featured,
        readingTimeMinutes: posts.readingTimeMinutes,
        publishedAt: posts.publishedAt,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
      })
      .from(posts)
      .innerJoin(postTags, eq(posts.id, postTags.postId))
      .innerJoin(tags, eq(postTags.tagId, tags.id))
      .where(and(whereClause, eq(tags.slug, tag)))
      .orderBy(desc(posts.publishedAt), desc(posts.createdAt))
      .limit(limit)
      .offset(offset);
  } else {
    query_builder = db
      .select({
        id: posts.id,
        pillar: posts.pillar,
        contentType: posts.contentType,
        category: posts.category,
        title: posts.title,
        slug: posts.slug,
        excerpt: posts.excerpt,
        coverImageUrl: posts.coverImageUrl,
        status: posts.status,
        featured: posts.featured,
        readingTimeMinutes: posts.readingTimeMinutes,
        publishedAt: posts.publishedAt,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
      })
      .from(posts)
      .where(whereClause)
      .orderBy(desc(posts.publishedAt), desc(posts.createdAt))
      .limit(limit)
      .offset(offset);
  }

  const data = await query_builder;

  // Get total count
  const [{ total }] = await db
    .select({ total: count() })
    .from(posts)
    .where(whereClause);

  // Fetch tags for each post
  const postsWithTags = await Promise.all(
    data.map(async (post) => {
      const postTagsList = await db
        .select({ name: tags.name, slug: tags.slug })
        .from(postTags)
        .innerJoin(tags, eq(postTags.tagId, tags.id))
        .where(eq(postTags.postId, post.id));

      return { ...post, tags: postTagsList };
    })
  );

  return {
    data: postsWithTags,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getPostBySlug(slug: string, pillar?: Pillar, publicOnly = true) {
  const conditions = [eq(posts.slug, slug)];
  if (pillar) conditions.push(eq(posts.pillar, pillar));
  if (publicOnly) conditions.push(eq(posts.status, 'published'));

  const [post] = await db
    .select()
    .from(posts)
    .where(and(...conditions))
    .limit(1);

  if (!post) return null;

  const postTagsList = await db
    .select({ name: tags.name, slug: tags.slug })
    .from(postTags)
    .innerJoin(tags, eq(postTags.tagId, tags.id))
    .where(eq(postTags.postId, post.id));

  return { ...post, tags: postTagsList };
}

export async function getPostById(id: string) {
  const [post] = await db
    .select()
    .from(posts)
    .where(eq(posts.id, id))
    .limit(1);

  if (!post) return null;

  const postTagsList = await db
    .select({ id: tags.id, name: tags.name, slug: tags.slug })
    .from(postTags)
    .innerJoin(tags, eq(postTags.tagId, tags.id))
    .where(eq(postTags.postId, post.id));

  return { ...post, tags: postTagsList };
}

export async function createPost(input: CreatePostInput, authorId: string) {
  const slug = input.slug || generateUniqueSlug(input.title);
  const readingTimeMinutes = calculateReadingTime(input.content);
  const publishedAt = input.status === 'published' ? new Date() : null;

  const [post] = await db.insert(posts).values({
    pillar: input.pillar,
    contentType: input.contentType,
    category: input.category ?? null,
    title: input.title,
    slug,
    content: input.content,
    excerpt: input.excerpt,
    coverImageUrl: input.coverImageUrl ?? null,
    status: input.status,
    featured: input.featured,
    readingTimeMinutes,
    publishedAt,
    authorId,
  }).returning();

  if (input.tagIds && input.tagIds.length > 0) {
    await db.insert(postTags).values(
      input.tagIds.map((tagId) => ({ postId: post.id, tagId }))
    );
  }

  return getPostById(post.id);
}

export async function updatePost(id: string, input: UpdatePostInput) {
  const existing = await getPostById(id);
  if (!existing) return null;

  const updates: Record<string, unknown> = { updatedAt: new Date() };

  if (input.title !== undefined) updates.title = input.title;
  if (input.slug !== undefined) updates.slug = input.slug;
  if (input.content !== undefined) {
    updates.content = input.content;
    updates.readingTimeMinutes = calculateReadingTime(input.content);
  }
  if (input.excerpt !== undefined) updates.excerpt = input.excerpt;
  if (input.coverImageUrl !== undefined) updates.coverImageUrl = input.coverImageUrl;
  if (input.status !== undefined) {
    updates.status = input.status;
    if (input.status === 'published' && !existing.publishedAt) {
      updates.publishedAt = new Date();
    }
  }
  if (input.featured !== undefined) updates.featured = input.featured;
  if (input.pillar !== undefined) updates.pillar = input.pillar;
  if (input.contentType !== undefined) updates.contentType = input.contentType;
  if (input.category !== undefined) updates.category = input.category;

  await db.update(posts).set(updates).where(eq(posts.id, id));

  if (input.tagIds !== undefined) {
    await db.delete(postTags).where(eq(postTags.postId, id));
    if (input.tagIds.length > 0) {
      await db.insert(postTags).values(
        input.tagIds.map((tagId) => ({ postId: id, tagId }))
      );
    }
  }

  return getPostById(id);
}

export async function deletePost(id: string) {
  const [deleted] = await db.delete(posts).where(eq(posts.id, id)).returning({ id: posts.id });
  return deleted ?? null;
}
