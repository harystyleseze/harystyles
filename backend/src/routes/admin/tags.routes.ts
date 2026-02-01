import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { createTagSchema, updateTagSchema } from '../../validators/tag.validator.js';
import * as tagService from '../../services/tag.service.js';
import { ERROR_CODES } from '../../types/index.js';

const adminTags = new Hono();

adminTags.get('/', async (c) => {
  const tags = await tagService.listTags();
  return c.json({ success: true, data: tags });
});

adminTags.post('/', zValidator('json', createTagSchema), async (c) => {
  const { name } = c.req.valid('json');

  try {
    const tag = await tagService.createTag(name);
    return c.json({ success: true, data: tag }, 201);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create tag';
    if (message.includes('unique') || message.includes('duplicate')) {
      return c.json(
        { success: false, error: { code: ERROR_CODES.CONFLICT, message: 'A tag with this name already exists' } },
        409
      );
    }
    throw err;
  }
});

adminTags.put('/:id', zValidator('json', updateTagSchema), async (c) => {
  const id = c.req.param('id');
  const { name } = c.req.valid('json');

  const tag = await tagService.updateTag(id, name);

  if (!tag) {
    return c.json(
      { success: false, error: { code: ERROR_CODES.NOT_FOUND, message: 'Tag not found' } },
      404
    );
  }

  return c.json({ success: true, data: tag });
});

adminTags.delete('/:id', async (c) => {
  const id = c.req.param('id');
  const deleted = await tagService.deleteTag(id);

  if (!deleted) {
    return c.json(
      { success: false, error: { code: ERROR_CODES.NOT_FOUND, message: 'Tag not found' } },
      404
    );
  }

  return c.json({ success: true, data: { message: 'Tag deleted' } });
});

export default adminTags;
