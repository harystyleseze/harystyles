import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { listPostsQuerySchema } from '../../validators/post.validator.js';
import * as postService from '../../services/post.service.js';
import { ERROR_CODES } from '../../types/index.js';

const imind = new Hono();

imind.get('/posts', zValidator('query', listPostsQuerySchema), async (c) => {
  const query = c.req.valid('query');

  const result = await postService.listPosts({
    ...query,
    pillar: 'imind',
    publicOnly: true,
  });

  return c.json({ success: true, ...result });
});

imind.get('/posts/:slug', async (c) => {
  const slug = c.req.param('slug');
  const post = await postService.getPostBySlug(slug, 'imind', true);

  if (!post) {
    return c.json(
      { success: false, error: { code: ERROR_CODES.NOT_FOUND, message: 'Post not found' } },
      404
    );
  }

  return c.json({ success: true, data: post });
});

export default imind;
