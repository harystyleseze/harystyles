import { Hono } from 'hono';
import * as mediaService from '../../services/media.service.js';
import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE } from '../../validators/media.validator.js';
import { ERROR_CODES, type AppEnv } from '../../types/index.js';

const adminMedia = new Hono<AppEnv>();

adminMedia.get('/', async (c) => {
  const page = parseInt(c.req.query('page') ?? '1');
  const limit = parseInt(c.req.query('limit') ?? '20');

  const result = await mediaService.listMedia(page, limit);
  return c.json({ success: true, ...result });
});

adminMedia.post('/upload', async (c) => {
  const body = await c.req.parseBody();
  const file = body['file'];
  const altText = typeof body['altText'] === 'string' ? body['altText'] : undefined;

  if (!file || !(file instanceof File)) {
    return c.json(
      { success: false, error: { code: ERROR_CODES.VALIDATION_ERROR, message: 'File is required' } },
      400
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    return c.json(
      { success: false, error: { code: ERROR_CODES.FILE_TOO_LARGE, message: 'File exceeds 10MB limit' } },
      413
    );
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type as typeof ALLOWED_MIME_TYPES[number])) {
    return c.json(
      { success: false, error: { code: ERROR_CODES.INVALID_FILE_TYPE, message: `File type ${file.type} is not allowed` } },
      415
    );
  }

  const uploadedBy = c.get('userId') as string;
  const record = await mediaService.uploadMedia(file, altText, uploadedBy);

  return c.json({
    success: true,
    data: {
      id: record.id,
      filename: record.filename,
      url: record.url,
      mimeType: record.mimeType,
      sizeBytes: record.sizeBytes,
    },
  }, 201);
});

adminMedia.delete('/:id', async (c) => {
  const id = c.req.param('id');
  const deleted = await mediaService.deleteMedia(id);

  if (!deleted) {
    return c.json(
      { success: false, error: { code: ERROR_CODES.NOT_FOUND, message: 'Media not found' } },
      404
    );
  }

  return c.json({ success: true, data: { message: 'Media deleted' } });
});

export default adminMedia;
