import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';
import auth from './auth.routes.js';
import iwrite from './public/iwrite.routes.js';
import imind from './public/imind.routes.js';
import adminPosts from './admin/posts.routes.js';
import adminTags from './admin/tags.routes.js';
import adminMedia from './admin/media.routes.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import * as tagService from '../services/tag.service.js';
import { db } from '../db/index.js';
import { subscribers } from '../db/schema.js';
import { ERROR_CODES } from '../types/index.js';

const api = new Hono();

// Health check
api.get('/health', (c) => c.json({ status: 'ok' }));

// Public routes
api.route('/auth', auth);
api.route('/iwrite', iwrite);
api.route('/imind', imind);

// Public tags
api.get('/tags', async (c) => {
  const tags = await tagService.listTags();
  return c.json({ success: true, data: tags });
});

// Subscribe
const subscribeSchema = z.object({
  email: z.string().email(),
  pillar: z.enum(['iwrite', 'imind']),
});

api.post('/subscribe', zValidator('json', subscribeSchema), async (c) => {
  const { email, pillar } = c.req.valid('json');

  try {
    await db.insert(subscribers).values({ email, pillar });
    return c.json({ success: true, data: { message: 'Subscribed successfully' } }, 201);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : '';
    if (message.includes('unique') || message.includes('duplicate')) {
      return c.json(
        { success: false, error: { code: ERROR_CODES.CONFLICT, message: 'Already subscribed to this pillar' } },
        409
      );
    }
    throw err;
  }
});

// Admin routes (all require auth)
api.use('/admin/*', authMiddleware);
api.route('/admin/posts', adminPosts);
api.route('/admin/tags', adminTags);
api.route('/admin/media', adminMedia);

export default api;
