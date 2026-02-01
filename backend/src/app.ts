import { Hono } from 'hono';
import { logger } from 'hono/logger';
import { createCorsMiddleware } from './middleware/cors.middleware.js';
import { ERROR_CODES } from './types/index.js';
import api from './routes/index.js';

const app = new Hono();

// Global middleware
app.use('*', logger());
app.use('*', createCorsMiddleware());

// Mount all API routes under /api/v1
app.route('/api/v1', api);

// Global error handler
app.onError((err, c) => {
  console.error('Unhandled error:', err);
  return c.json(
    {
      success: false,
      error: {
        code: ERROR_CODES.INTERNAL_ERROR,
        message: process.env.NODE_ENV === 'production'
          ? 'Internal server error'
          : err.message,
      },
    },
    500
  );
});

// 404 handler
app.notFound((c) => {
  return c.json(
    { success: false, error: { code: ERROR_CODES.NOT_FOUND, message: 'Route not found' } },
    404
  );
});

export { app };
