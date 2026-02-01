import { Client } from 'minio';

export const minioClient = new Client({
  endPoint: process.env.MINIO_ENDPOINT ?? 'localhost',
  port: parseInt(process.env.MINIO_PORT ?? '9000'),
  useSSL: false,
  accessKey: process.env.MINIO_ACCESS_KEY ?? '',
  secretKey: process.env.MINIO_SECRET_KEY ?? '',
});

export async function initMinIO() {
  const bucket = process.env.MINIO_BUCKET!;
  const exists = await minioClient.bucketExists(bucket);

  if (!exists) {
    await minioClient.makeBucket(bucket);

    const policy = {
      Version: '2012-10-17',
      Statement: [
        {
          Effect: 'Allow',
          Principal: { AWS: ['*'] },
          Action: ['s3:GetObject'],
          Resource: [`arn:aws:s3:::${bucket}/uploads/*`],
        },
      ],
    };

    await minioClient.setBucketPolicy(bucket, JSON.stringify(policy));
    console.log(`MinIO bucket "${bucket}" created with public read policy.`);
  } else {
    console.log(`MinIO bucket "${bucket}" already exists.`);
  }
}
