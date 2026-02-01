import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { createPostSchema, updatePostSchema, listPostsQuerySchema } from '../../validators/post.validator.js';
import * as postService from '../../services/post.service.js';
import { ERROR_CODES, type AppEnv } from '../../types/index.js';

const adminPosts = new Hono<AppEnv>();

adminPosts.get('/', zValidator('query', listPostsQuerySchema), async (c) => {
  const query = c.req.valid('query');
  const result = await postService.listPosts({ ...query, publicOnly: false });
  return c.json({ success: true, ...result });
});

adminPosts.get('/:id', async (c) => {
  const id = c.req.param('id');
  const post = await postService.getPostById(id);

  if (!post) {
    return c.json(
      { success: false, error: { code: ERROR_CODES.NOT_FOUND, message: 'Post not found' } },
      404
    );
  }

  return c.json({ success: true, data: post });
});

adminPosts.post('/', zValidator('json', createPostSchema), async (c) => {
  const input = c.req.valid('json');
  const authorId = c.get('userId') as string;

  try {
    const post = await postService.createPost(input, authorId);
    return c.json({ success: true, data: post }, 201);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create post';
    if (message.includes('unique') || message.includes('duplicate')) {
      return c.json(
        { success: false, error: { code: ERROR_CODES.CONFLICT, message: 'A post with this slug already exists' } },
        409
      );
    }
    throw err;
  }
});

adminPosts.put('/:id', zValidator('json', updatePostSchema), async (c) => {
  const id = c.req.param('id');
  const input = c.req.valid('json');

  const post = await postService.updatePost(id, input);

  if (!post) {
    return c.json(
      { success: false, error: { code: ERROR_CODES.NOT_FOUND, message: 'Post not found' } },
      404
    );
  }

  return c.json({ success: true, data: post });
});

adminPosts.delete('/:id', async (c) => {
  const id = c.req.param('id');
  const deleted = await postService.deletePost(id);

  if (!deleted) {
    return c.json(
      { success: false, error: { code: ERROR_CODES.NOT_FOUND, message: 'Post not found' } },
      404
    );
  }

  return c.json({ success: true, data: { message: 'Post deleted' } });
});

export default adminPosts;
