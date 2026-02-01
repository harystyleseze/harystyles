import { z } from 'zod';

export const createPostSchema = z.object({
  pillar: z.enum(['iwrite', 'imind']),
  contentType: z.enum(['essay', 'poem', 'article']),
  category: z.enum(['ai', 'startups', 'systems']).nullable().optional(),
  title: z.string().min(1).max(300),
  slug: z.string().min(1).max(300).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens').optional(),
  content: z.string().min(1),
  excerpt: z.string().min(1).max(500),
  coverImageUrl: z.string().url().nullable().optional(),
  status: z.enum(['draft', 'published']).default('draft'),
  featured: z.boolean().default(false),
  tagIds: z.array(z.string().uuid()).optional(),
}).refine(
  (data) => data.pillar !== 'imind' || (data.category !== null && data.category !== undefined),
  { message: 'Category is required for imind articles', path: ['category'] }
).refine(
  (data) => data.pillar !== 'iwrite' || ['essay', 'poem'].includes(data.contentType),
  { message: 'iwrite only supports essays and poems', path: ['contentType'] }
).refine(
  (data) => data.pillar !== 'imind' || data.contentType === 'article',
  { message: 'imind only supports articles', path: ['contentType'] }
);

export const updatePostSchema = z.object({
  pillar: z.enum(['iwrite', 'imind']).optional(),
  contentType: z.enum(['essay', 'poem', 'article']).optional(),
  category: z.enum(['ai', 'startups', 'systems']).nullable().optional(),
  title: z.string().min(1).max(300).optional(),
  slug: z.string().min(1).max(300).regex(/^[a-z0-9-]+$/).optional(),
  content: z.string().min(1).optional(),
  excerpt: z.string().min(1).max(500).optional(),
  coverImageUrl: z.string().url().nullable().optional(),
  status: z.enum(['draft', 'published']).optional(),
  featured: z.boolean().optional(),
  tagIds: z.array(z.string().uuid()).optional(),
});

export const listPostsQuerySchema = z.object({
  pillar: z.enum(['iwrite', 'imind']).optional(),
  status: z.enum(['draft', 'published']).optional(),
  contentType: z.enum(['essay', 'poem', 'article']).optional(),
  category: z.enum(['ai', 'startups', 'systems']).optional(),
  tag: z.string().optional(),
  featured: z.coerce.boolean().optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(10),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;
export type ListPostsQuery = z.infer<typeof listPostsQuerySchema>;
