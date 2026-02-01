import { count, eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { tags, postTags } from '../db/schema.js';
import { slugify } from '../lib/slug.js';

export async function listTags() {
  const allTags = await db
    .select({
      id: tags.id,
      name: tags.name,
      slug: tags.slug,
      createdAt: tags.createdAt,
    })
    .from(tags)
    .orderBy(tags.name);

  // Get post count for each tag
  const tagsWithCounts = await Promise.all(
    allTags.map(async (tag) => {
      const [{ postCount }] = await db
        .select({ postCount: count() })
        .from(postTags)
        .where(eq(postTags.tagId, tag.id));

      return { ...tag, postCount };
    })
  );

  return tagsWithCounts;
}

export async function createTag(name: string) {
  const slug = slugify(name);

  const [tag] = await db.insert(tags).values({ name, slug }).returning();
  return tag;
}

export async function updateTag(id: string, name: string) {
  const slug = slugify(name);

  const [tag] = await db
    .update(tags)
    .set({ name, slug })
    .where(eq(tags.id, id))
    .returning();

  return tag ?? null;
}

export async function deleteTag(id: string) {
  const [deleted] = await db.delete(tags).where(eq(tags.id, id)).returning({ id: tags.id });
  return deleted ?? null;
}
