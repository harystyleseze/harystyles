import type { Context, Next } from 'hono';
import { verifyAccessToken } from '../lib/jwt.js';
import { ERROR_CODES } from '../types/index.js';

export async function authMiddleware(c: Context, next: Next) {
  const authHeader = c.req.header('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json(
      { success: false, error: { code: ERROR_CODES.UNAUTHORIZED, message: 'Missing or invalid authorization header' } },
      401
    );
  }

  const token = authHeader.slice(7);

  try {
    const payload = await verifyAccessToken(token);
    c.set('userId', payload.sub);
    c.set('userEmail', payload.email);
    await next();
  } catch {
    return c.json(
      { success: false, error: { code: ERROR_CODES.UNAUTHORIZED, message: 'Invalid or expired token' } },
      401
    );
  }
}
