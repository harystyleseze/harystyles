import { z } from 'zod';

export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'application/pdf',
] as const;

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const uploadMediaSchema = z.object({
  altText: z.string().max(500).optional(),
});

export type UploadMediaInput = z.infer<typeof uploadMediaSchema>;
