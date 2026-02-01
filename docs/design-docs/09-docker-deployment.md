# 09 — Docker & Deployment

> Everything runs in Docker Compose. Zero external dependencies. Self-hosted.

---

## Services Overview

| Service | Image | Ports | Volumes | Depends On |
|---|---|---|---|---|
| `caddy` | `caddy:2.10.2-alpine` | `80:80`, `443:443` | `caddy_data`, `caddy_config`, `./Caddyfile` | frontend, backend |
| `frontend` | Custom (Dockerfile) | `3000` (internal) | — | backend |
| `backend` | Custom (Dockerfile) | `8000` (internal) | — | postgres, minio |
| `postgres` | `postgres:18.1-alpine` | `5432` (internal) | `postgres_data` | — |
| `minio` | `minio/minio:RELEASE.2025-04-22T22-12-26Z` | `9000`, `9001` (internal) | `minio_data` | — |

> **Note on MinIO:** As of October 2025, MinIO discontinued publishing new Docker Hub images. The `RELEASE.2025-04-22T22-12-26Z` tag is the last stable published image. For future updates, consider building from source using the provided multi-stage Dockerfile or switching to `cgr.dev/chainguard/minio`.

---

## Docker Compose

```yaml
# docker-compose.yml

services:
  caddy:
    image: caddy:2.10.2-alpine
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - caddy_data:/data
      - caddy_config:/config
    depends_on:
      frontend:
        condition: service_started
      backend:
        condition: service_started
    networks:
      - harystyles

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    restart: unless-stopped
    environment:
      - NODE_ENV=production
      - BACKEND_URL=http://backend:8000
    depends_on:
      backend:
        condition: service_started
    networks:
      - harystyles

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    restart: unless-stopped
    environment:
      - NODE_ENV=production
      - PORT=8000
      - DATABASE_URL=postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@postgres:5432/${POSTGRES_DB}
      - MINIO_ENDPOINT=minio
      - MINIO_PORT=9000
      - MINIO_ACCESS_KEY=${MINIO_ACCESS_KEY}
      - MINIO_SECRET_KEY=${MINIO_SECRET_KEY}
      - MINIO_BUCKET=${MINIO_BUCKET}
      - MINIO_PUBLIC_URL=${MINIO_PUBLIC_URL}
      - JWT_SECRET=${JWT_SECRET}
      - JWT_REFRESH_SECRET=${JWT_REFRESH_SECRET}
      - ADMIN_EMAIL=${ADMIN_EMAIL}
      - ADMIN_PASSWORD=${ADMIN_PASSWORD}
      - ADMIN_NAME=${ADMIN_NAME}
      - CORS_ORIGINS=${CORS_ORIGINS}
    depends_on:
      postgres:
        condition: service_healthy
      minio:
        condition: service_started
    networks:
      - harystyles

  postgres:
    image: postgres:18.1-alpine
    restart: unless-stopped
    environment:
      - POSTGRES_USER=${POSTGRES_USER}
      - POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
      - POSTGRES_DB=${POSTGRES_DB}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 5s
      timeout: 5s
      retries: 5
    networks:
      - harystyles

  minio:
    image: minio/minio:RELEASE.2025-04-22T22-12-26Z
    restart: unless-stopped
    command: server /data --console-address ":9001"
    environment:
      - MINIO_ROOT_USER=${MINIO_ACCESS_KEY}
      - MINIO_ROOT_PASSWORD=${MINIO_SECRET_KEY}
    volumes:
      - minio_data:/data
    healthcheck:
      test: ["CMD", "mc", "ready", "local"]
      interval: 5s
      timeout: 5s
      retries: 5
    networks:
      - harystyles

volumes:
  caddy_data:
  caddy_config:
  postgres_data:
  minio_data:

networks:
  harystyles:
    driver: bridge
```

---

## Development Override

```yaml
# docker-compose.dev.yml
# Usage: docker compose -f docker-compose.yml -f docker-compose.dev.yml up

services:
  frontend:
    build:
      target: development
    volumes:
      - ./frontend/src:/app/src
    environment:
      - NODE_ENV=development
      - BACKEND_URL=http://backend:8000
    ports:
      - "3000:3000"

  backend:
    build:
      target: development
    volumes:
      - ./backend/src:/app/src
    environment:
      - NODE_ENV=development
    ports:
      - "8000:8000"

  postgres:
    ports:
      - "5432:5432"

  minio:
    ports:
      - "9000:9000"
      - "9001:9001"
```

---

## Dockerfiles

### Frontend Dockerfile

```dockerfile
# frontend/Dockerfile

# ── Base ──
FROM node:24-alpine AS base
WORKDIR /app

# ── Dependencies ──
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# ── Development ──
FROM base AS development
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NODE_ENV=development
EXPOSE 3000
CMD ["npm", "run", "dev"]

# ── Build ──
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ── Production ──
FROM base AS production
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
```

### Backend Dockerfile

```dockerfile
# backend/Dockerfile

# ── Base ──
FROM node:24-alpine AS base
WORKDIR /app

# ── Dependencies ──
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# ── Development ──
FROM base AS development
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NODE_ENV=development
EXPOSE 8000
CMD ["npx", "tsx", "watch", "src/index.ts"]

# ── Build ──
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ── Production ──
FROM base AS production
ENV NODE_ENV=production

RUN addgroup --system --gid 1001 hono
RUN adduser --system --uid 1001 hono

COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder --chown=hono:hono /app/dist ./dist
COPY --from=builder /app/package.json ./

USER hono
EXPOSE 8000

CMD ["node", "dist/index.js"]
```

---

## Caddyfile

```caddyfile
# Caddyfile

# Main site
harystyles.com {
    # API routes → backend
    handle /api/* {
        reverse_proxy backend:8000
    }

    # Everything else → frontend
    handle {
        reverse_proxy frontend:3000
    }
}

# iwrite subdomain
iwrite.harystyles.com {
    handle /api/* {
        reverse_proxy backend:8000
    }

    handle {
        reverse_proxy frontend:3000
    }
}

# imind subdomain
imind.harystyles.com {
    handle /api/* {
        reverse_proxy backend:8000
    }

    handle {
        reverse_proxy frontend:3000
    }
}

# Media (MinIO public access)
media.harystyles.com {
    reverse_proxy minio:9000
}
```

Caddy automatically provisions and renews TLS certificates via Let's Encrypt for all configured domains.

### Local Development Caddyfile

For local development without real domains:

```caddyfile
# Caddyfile.dev

:80 {
    handle /api/* {
        reverse_proxy backend:8000
    }

    handle {
        reverse_proxy frontend:3000
    }
}
```

---

## Environment Variables

```bash
# .env.example

# ── PostgreSQL ──
POSTGRES_USER=harystyles
POSTGRES_PASSWORD=          # Generate: openssl rand -base64 32
POSTGRES_DB=harystyles

# ── MinIO ──
MINIO_ACCESS_KEY=           # Generate: openssl rand -hex 16
MINIO_SECRET_KEY=           # Generate: openssl rand -base64 32
MINIO_BUCKET=harystyles
MINIO_PUBLIC_URL=https://media.harystyles.com

# ── JWT ──
JWT_SECRET=                 # Generate: openssl rand -base64 64
JWT_REFRESH_SECRET=         # Generate: openssl rand -base64 64

# ── Admin ──
ADMIN_EMAIL=admin@harystyles.com
ADMIN_PASSWORD=             # Set a strong password
ADMIN_NAME=Harystyles

# ── CORS ──
CORS_ORIGINS=https://harystyles.com,https://iwrite.harystyles.com,https://imind.harystyles.com
```

---

## MinIO Bucket Setup

On first deployment, create the bucket and set the access policy. This runs as part of the backend startup:

```typescript
// backend/src/lib/minio.ts

import { Client } from 'minio';

const minioClient = new Client({
  endPoint: process.env.MINIO_ENDPOINT!,
  port: parseInt(process.env.MINIO_PORT!),
  useSSL: false,
  accessKey: process.env.MINIO_ACCESS_KEY!,
  secretKey: process.env.MINIO_SECRET_KEY!,
});

export async function initMinIO() {
  const bucket = process.env.MINIO_BUCKET!;
  const exists = await minioClient.bucketExists(bucket);

  if (!exists) {
    await minioClient.makeBucket(bucket);

    // Set public read policy for the uploads prefix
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
  }
}

export { minioClient };
```

---

## Backend Startup Sequence

```typescript
// backend/src/index.ts

import { serve } from '@hono/node-server';
import { app } from './app';
import { runMigrations } from './db';
import { initMinIO } from './lib/minio';
import { seedAdmin } from './db/seed';

async function start() {
  // 1. Run database migrations
  await runMigrations();

  // 2. Seed admin user (if not exists)
  await seedAdmin();

  // 3. Initialize MinIO bucket
  await initMinIO();

  // 4. Start server
  const port = parseInt(process.env.PORT ?? '8000');
  serve({ fetch: app.fetch, port }, (info) => {
    console.log(`Backend running on port ${info.port}`);
  });
}

start();
```

---

## Deployment Commands

```bash
# First-time setup
cp .env.example .env
# Edit .env with your values

# Build and start all services
docker compose up -d --build

# View logs
docker compose logs -f

# View specific service logs
docker compose logs -f backend

# Stop all services
docker compose down

# Stop and remove volumes (destructive — deletes data)
docker compose down -v

# Rebuild a specific service
docker compose up -d --build backend

# Run database migrations manually
docker compose exec backend npx drizzle-kit migrate

# Open Drizzle Studio (development)
docker compose exec backend npx drizzle-kit studio
```

---

## Health Checks

| Service | Health Check | Interval |
|---|---|---|
| PostgreSQL | `pg_isready` | 5s |
| MinIO | `mc ready local` | 5s |
| Backend | `GET /api/v1/health` → 200 | 10s |
| Frontend | TCP port 3000 | 10s |

The backend health endpoint:

```typescript
// In app.ts
app.get('/api/v1/health', (c) => c.json({ status: 'ok' }));
```

---

## Production Checklist

- [ ] Set strong passwords in `.env` (use `openssl rand`)
- [ ] DNS: A records for `harystyles.com`, `iwrite.harystyles.com`, `imind.harystyles.com`, `media.harystyles.com`
- [ ] Firewall: Allow ports 80 and 443 only
- [ ] Backup strategy: PostgreSQL `pg_dump` via cron + MinIO bucket replication
- [ ] Monitoring: Docker health checks + `docker compose ps`
- [ ] Log rotation: Docker daemon log configuration
- [ ] Update strategy: Pull latest images, rebuild, `docker compose up -d`
