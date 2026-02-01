import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { loginSchema } from '../validators/auth.validator.js';
import { rateLimitMiddleware } from '../middleware/rate-limit.middleware.js';
import * as authService from '../services/auth.service.js';
import { verifyRefreshToken, signAccessToken, signRefreshToken } from '../lib/jwt.js';
import { ERROR_CODES } from '../types/index.js';

const auth = new Hono();

auth.post('/login', rateLimitMiddleware, zValidator('json', loginSchema), async (c) => {
  const { email, password } = c.req.valid('json');
  const result = await authService.login(email, password);

  if (!result) {
    return c.json(
      { success: false, error: { code: ERROR_CODES.UNAUTHORIZED, message: 'Invalid email or password' } },
      401
    );
  }

  setCookie(c, 'refreshToken', result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Strict',
    path: '/api/v1/auth',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  return c.json({
    success: true,
    data: {
      accessToken: result.accessToken,
      user: result.user,
    },
  });
});

auth.post('/refresh', async (c) => {
  const refreshToken = getCookie(c, 'refreshToken');

  if (!refreshToken) {
    return c.json(
      { success: false, error: { code: ERROR_CODES.UNAUTHORIZED, message: 'No refresh token' } },
      401
    );
  }

  try {
    const payload = await verifyRefreshToken(refreshToken);

    const user = await authService.getUserById(payload.sub!);
    if (!user) {
      return c.json(
        { success: false, error: { code: ERROR_CODES.UNAUTHORIZED, message: 'User not found' } },
        401
      );
    }

    const newAccessToken = await signAccessToken({ sub: user.id, email: user.email });
    const newRefreshToken = await signRefreshToken({ sub: user.id, email: user.email });

    setCookie(c, 'refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict',
      path: '/api/v1/auth',
      maxAge: 60 * 60 * 24 * 7,
    });

    return c.json({
      success: true,
      data: { accessToken: newAccessToken, user },
    });
  } catch {
    return c.json(
      { success: false, error: { code: ERROR_CODES.UNAUTHORIZED, message: 'Invalid or expired refresh token' } },
      401
    );
  }
});

auth.post('/logout', (c) => {
  deleteCookie(c, 'refreshToken', { path: '/api/v1/auth' });
  return c.json({ success: true, data: { message: 'Logged out' } });
});

export default auth;
