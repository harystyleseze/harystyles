import { count, desc, eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { db } from '../db/index.js';
import { media } from '../db/schema.js';
import { minioClient } from '../lib/minio.js';

function sanitizeFilename(filename: string): string {
  return filename
    .toLowerCase()
    .replace(/[^a-z0-9.-]/g, '-')
    .replace(/-+/g, '-');
}

export async function listMedia(page: number, limit: number) {
  const offset = (page - 1) * limit;

  const data = await db
    .select()
    .from(media)
    .orderBy(desc(media.uploadedAt))
    .limit(limit)
    .offset(offset);

  const [{ total }] = await db.select({ total: count() }).from(media);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function uploadMedia(
  file: File,
  altText: string | undefined,
  uploadedBy: string
) {
  const bucket = process.env.MINIO_BUCKET!;
  const publicUrl = process.env.MINIO_PUBLIC_URL!;

  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const uniqueId = nanoid(8);
  const sanitized = sanitizeFilename(file.name);
  const storageKey = `uploads/${year}/${month}/${uniqueId}-${sanitized}`;

  const buffer = Buffer.from(await file.arrayBuffer());

  await minioClient.putObject(bucket, storageKey, buffer, buffer.length, {
    'Content-Type': file.type,
  });

  const url = `${publicUrl}/${bucket}/${storageKey}`;

  const [record] = await db.insert(media).values({
    filename: `${uniqueId}-${sanitized}`,
    originalName: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
    storageKey,
    url,
    altText: altText ?? null,
    uploadedBy,
  }).returning();

  return record;
}

export async function deleteMedia(id: string) {
  const [record] = await db
    .select()
    .from(media)
    .where(eq(media.id, id))
    .limit(1);

  if (!record) return null;

  const bucket = process.env.MINIO_BUCKET!;
  await minioClient.removeObject(bucket, record.storageKey);

  await db.delete(media).where(eq(media.id, id));

  return record;
}
