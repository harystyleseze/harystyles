# Harystyles

> Building systems that function. Writing stories that resonate.

A self-hosted content platform with two creative pillars:

- **iwrite** — essays and poetry (the soul)
- **imind** — articles on AI, startups, and systems (the mind)

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                        Docker Compose                            │
│                                                                  │
│  ┌──────────┐     ┌──────────────┐     ┌───────────────┐        │
│  │  Caddy    │────>│   Frontend   │     │   Backend     │        │
│  │  Reverse  │     │  (Next.js)   │────>│   (Hono)      │        │
│  │  Proxy    │────>│  Port 3000   │     │   Port 8000   │        │
│  │  :80/:443 │     └──────────────┘     └───────┬───────┘        │
│  └──────────┘                                   │                │
│       │                                    ┌────┴────┐           │
│       │                                    │         │           │
│       │                              ┌─────v──┐  ┌──v──────┐    │
│       │                              │ Postgres│  │  MinIO  │    │
│       │                              │  :5432  │  │  :9000  │    │
│       └─────────────────────────────>│         │  │  :9001  │    │
│                                      └────────┘  └─────────┘    │
└──────────────────────────────────────────────────────────────────┘
```

### Request Flow

```
Browser → Caddy (TLS termination + routing)
  ├── harystyles.com/*           → Frontend (Next.js)
  ├── iwrite.harystyles.com/*    → Frontend (Next.js)
  ├── imind.harystyles.com/*     → Frontend (Next.js)
  ├── */api/*                    → Backend (Hono)
  └── media.harystyles.com/*     → MinIO (object storage)
```

## Tech Stack

| Layer | Technology |
|---|---|
| Reverse Proxy | Caddy 2.10 (automatic HTTPS) |
| Frontend | Next.js 16, React 19, Tailwind CSS 4, Zustand |
| Backend | Hono 4.11, Drizzle ORM, Zod |
| Database | PostgreSQL 18 |
| Object Storage | MinIO (S3-compatible) |
| Auth | JWT (access + refresh tokens), Argon2id |
| Runtime | Node.js 24 LTS |
| Containerization | Docker Compose |

## Quick Start (Docker Compose)

```bash
# 1. Clone the repo
git clone https://github.com/harystyleseze/harystyles.git
cd harystyles

# 2. Create environment file
cp .env.example .env
# Edit .env — fill in passwords and secrets (see comments for generators)

# 3. Start all services
docker compose up -d

# 4. Run database migrations
docker compose exec backend node dist/index.js
# Migrations run automatically on startup

# 5. Open in browser
# http://localhost (through Caddy)
```

## Development Setup

### With Docker (recommended)

```bash
cp .env.example .env
# Fill in .env values

docker compose -f docker-compose.yml -f docker-compose.dev.yml up
```

This mounts source directories for hot-reload and exposes service ports directly.

### Without Docker

You need PostgreSQL and MinIO running locally (or remotely).

**Backend:**

```bash
cd backend
cp .env.example .env.local
# Edit .env.local — set DATABASE_URL, MINIO_*, JWT_*, ADMIN_*

npm install
npm run db:migrate
npm run dev           # Starts on http://localhost:8000
```

**Frontend:**

```bash
cd frontend
cp .env.example .env.local
# Edit .env.local — set BACKEND_URL and NEXT_PUBLIC_API_URL

npm install
npm run dev           # Starts on http://localhost:3000
```

## Project Structure

```
harystyles/
├── backend/              # Hono REST API
│   ├── src/
│   │   ├── routes/       # API route handlers
│   │   ├── services/     # Business logic
│   │   ├── db/           # Drizzle schema, migrations, seed
│   │   ├── middleware/    # Auth, CORS, rate limiting
│   │   ├── lib/          # JWT, MinIO, hashing utilities
│   │   ├── validators/   # Zod request schemas
│   │   └── types/        # TypeScript types
│   └── Dockerfile
├── frontend/             # Next.js SSR + admin UI
│   ├── src/
│   │   ├── app/          # App Router pages
│   │   │   ├── (main)/   # harystyles.com homepage
│   │   │   ├── (iwrite)/ # iwrite pillar layouts
│   │   │   ├── (imind)/  # imind pillar layouts
│   │   │   └── admin/    # Admin dashboard
│   │   ├── components/   # Shared React components
│   │   ├── lib/          # API client, constants, utilities
│   │   ├── stores/       # Zustand state stores
│   │   └── types/        # TypeScript types
│   └── Dockerfile
├── docs/
│   └── design-docs/      # Architecture and design documentation
├── docker-compose.yml    # Production compose
├── docker-compose.dev.yml # Development overrides
├── Caddyfile             # Reverse proxy configuration
└── .env.example          # Docker Compose env template
```

## Environment Variables

### Docker Compose (`.env`)

| Variable | Description |
|---|---|
| `POSTGRES_USER` | PostgreSQL username |
| `POSTGRES_PASSWORD` | PostgreSQL password |
| `POSTGRES_DB` | PostgreSQL database name |
| `MINIO_ACCESS_KEY` | MinIO access key |
| `MINIO_SECRET_KEY` | MinIO secret key |
| `MINIO_BUCKET` | MinIO bucket name |
| `MINIO_PUBLIC_URL` | Public URL for media files |
| `JWT_SECRET` | JWT access token secret |
| `JWT_REFRESH_SECRET` | JWT refresh token secret |
| `ADMIN_EMAIL` | Initial admin email |
| `ADMIN_PASSWORD` | Initial admin password |
| `ADMIN_NAME` | Initial admin display name |
| `CORS_ORIGINS` | Comma-separated allowed origins |

See [`backend/.env.example`](backend/.env.example) and [`frontend/.env.example`](frontend/.env.example) for standalone development variables.

## Available Scripts

### Backend

| Script | Description |
|---|---|
| `npm run dev` | Start dev server with hot-reload (tsx watch) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled server |
| `npm run db:generate` | Generate Drizzle migration files |
| `npm run db:migrate` | Apply database migrations |
| `npm run db:studio` | Open Drizzle Studio (database GUI) |

### Frontend

| Script | Description |
|---|---|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |

## Design Docs

Detailed architecture and design decisions are in [`docs/design-docs/`](docs/design-docs/).

## License

MIT
