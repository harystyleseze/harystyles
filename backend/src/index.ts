import 'dotenv/config';
import './types/env.js';
import { serve } from '@hono/node-server';
import { app } from './app.js';
import { runMigrations } from './db/index.js';
import { initMinIO } from './lib/minio.js';
import { seedAdmin } from './db/seed.js';

async function start() {
  try {
    // 1. Run database migrations
    await runMigrations();
    console.log('Database migrations applied.');

    // 2. Seed admin user (if not exists)
    await seedAdmin();

    // 3. Initialize MinIO bucket
    await initMinIO();

    // 4. Start server
    const port = parseInt(process.env.PORT ?? '8000');
    serve({ fetch: app.fetch, port }, (info) => {
      console.log(`Backend running on http://localhost:${info.port}`);
    });
  } catch (err) {
    console.error('Failed to start backend:', err);
    process.exit(1);
  }
}

start();
